import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  Bookmark,
  BookmarkX,
  Check,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  deleteUserAccount,
  fetchRecommendations,
  isBackendConfigured,
  requestEmailVerification,
  updateUserEmail,
  updateUserMobileSettings,
  verifyEmailAddress,
} from '../api/client.js';
import {
  INDIA_STATES,
  JOB_INTEREST_OPTIONS,
  QUALIFICATION_OPTIONS,
  SUB_NAV_CATEGORIES,
  getQualificationLabel,
  getStateLabel,
  matchJobsForAlertProfile,
  matchesSubCategory,
  normalizeCategoryId,
  normalizeInterestList,
} from '../data/portalData.js';

const PREFS_STORAGE_KEY = 'abc_alert_prefs_v1';

const DEFAULT_PREFS = {
  jobs: true,
  admitCards: true,
  results: true,
  answerKeys: true,
  syllabus: false,
};

const ALERT_OPTIONS = [
  { key: 'jobs', label: 'Latest Job Notifications' },
  { key: 'admitCards', label: 'Admit Card Releases' },
  { key: 'results', label: 'Exam Results & Merit Lists' },
  { key: 'answerKeys', label: 'Answer Key & Objection Dates' },
  { key: 'syllabus', label: 'Updated Syllabus PDFs' },
];

const UPDATE_TABS = [
  { id: 'all', label: 'All' },
  { id: 'Latest Jobs', label: 'Latest Jobs' },
  { id: 'Admit Card', label: 'Admit Card' },
  { id: 'Results', label: 'Results' },
  { id: 'Answer Key', label: 'Answer Key' },
  { id: 'Syllabus', label: 'Syllabus' },
];

function getInitials(user) {
  const source = (user?.name || user?.email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function getExamInterestLabel(categoryId) {
  const normalized = normalizeCategoryId(categoryId);
  if (!normalized || normalized === 'all') return 'All Govt Exams';
  return SUB_NAV_CATEGORIES.find((cat) => cat.id === normalized)?.label || categoryId;
}

function readStoredPrefs(email) {
  if (!email) return { ...DEFAULT_PREFS };
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const map = JSON.parse(raw);
    return { ...DEFAULT_PREFS, ...(map[email.toLowerCase()] || {}) };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function writeStoredPrefs(email, prefs) {
  if (!email) return;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[email.toLowerCase()] = prefs;
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors.
  }
}

function formatToday() {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
}

function computeLocalJobMatchScore(job, { qualification, location, jobInterests }) {
  let score = 0;
  const reasons = [];
  const qualText = `${job.qualification || ''} ${job.title || ''} ${job.summary || ''}`.toLowerCase();
  const stateVal = String(job.state || '').trim().toLowerCase();

  if (!qualification || qualification === 'any' || qualification === 'all') {
    score += 15;
  } else if (
    (qualification === '10th' && /\b(10th|sslc|matric)\b/i.test(qualText)) ||
    (qualification === '12th' && /\b(12th|hsc|intermediate|higher secondary)\b/i.test(qualText)) ||
    (qualification === 'iti-diploma' && /\b(iti|diploma|polytechnic|apprentice)\b/i.test(qualText)) ||
    (qualification === 'graduate' && /\b(bachelor|graduation|graduate|degree|any discipline|any stream)\b/i.test(qualText)) ||
    (qualification === 'engineering' && /\b(b\.e\.|b\.tech|engineering|engineer|gate|diploma)\b/i.test(qualText)) ||
    (qualification === 'post-graduate' && /\b(master|post graduate|pg\b|m\.sc|m\.a|m\.tech|mba)\b/i.test(qualText)) ||
    (qualification === 'teaching' && /\b(b\.ed|d\.el\.ed|ctet|stet|tgt|pgt|teacher|teaching)\b/i.test(qualText))
  ) {
    score += 35;
    reasons.push('Qualification match');
  }

  if (!Array.isArray(jobInterests) || jobInterests.length === 0) {
    score += 15;
  } else if (jobInterests.some((cat) => matchesSubCategory(job, cat))) {
    score += 35;
    reasons.push('Preferred sector');
  }

  if (!location || location === 'all') {
    score += 12;
  } else if (!stateVal) {
    score += 20;
    reasons.push('All-India');
  } else if (stateVal === location) {
    score += 20;
    reasons.push('State match');
  }

  const bounded = Math.max(0, Math.min(100, score));
  const tier = bounded >= 75 ? 'strong' : bounded >= 50 ? 'good' : 'partial';
  return { score: bounded, tier, reason: reasons.join(' · ') };
}

function readBrowserNotifOptIn() {
  try {
    return window.localStorage.getItem('abc_browser_notif_opt_in') === '1';
  } catch {
    return false;
  }
}

export default function DashboardPage({
  currentUser,
  jobs,
  admitCards,
  results,
  answerKeys,
  syllabus,
  savedJobIds,
  onToggleSaveJob,
  onViewJobDetails,
  onNavigate,
  onSelectInterest,
  onSaveAlertProfile,
  onSavePreferences,
  onUserUpdated,
  onEmailChanged,
  onChangePassword,
  onAccountDeleted,
  onLogout,
}) {
  const [prefs, setPrefs] = useState(() => readStoredPrefs(currentUser?.email));
  const [prefSaved, setPrefSaved] = useState(false);
  const [prefError, setPrefError] = useState('');
  const [mobileInput, setMobileInput] = useState(currentUser?.mobile || '');
  const [mobileAlertsOptIn, setMobileAlertsOptIn] = useState(
    Boolean(currentUser?.mobileAlertsOptIn ?? currentUser?.mobile)
  );
  const [activeUpdateTab, setActiveUpdateTab] = useState('all');
  const [emailFormOpen, setEmailFormOpen] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');
  const [emailPasswordInput, setEmailPasswordInput] = useState('');
  const [emailFeedback, setEmailFeedback] = useState(null);
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [editQual, setEditQual] = useState(currentUser?.qualification || 'any');
  const [editLocation, setEditLocation] = useState(currentUser?.location || 'all');
  const [editInterests, setEditInterests] = useState(() =>
    normalizeInterestList(currentUser?.jobInterests, currentUser?.examInterest || '')
  );
  const [profileSaving, setProfileSaving] = useState(false);
  const [remoteRecMap, setRemoteRecMap] = useState({});
  const [browserNotifOptIn, setBrowserNotifOptIn] = useState(() => readBrowserNotifOptIn());
  const [browserNotifStatus, setBrowserNotifStatus] = useState('');
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifyCodeInput, setVerifyCodeInput] = useState('');
  const [verifyFeedback, setVerifyFeedback] = useState(null);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteFeedback, setDeleteFeedback] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    setPrefs(readStoredPrefs(currentUser?.email));
    setPrefSaved(false);
    setPrefError('');
  }, [currentUser?.email]);

  useEffect(() => {
    setMobileInput(currentUser?.mobile || '');
    setMobileAlertsOptIn(Boolean(currentUser?.mobileAlertsOptIn ?? currentUser?.mobile));
  }, [currentUser?.mobile, currentUser?.mobileAlertsOptIn]);

  useEffect(() => {
    setEditQual(currentUser?.qualification || 'any');
    setEditLocation(currentUser?.location || 'all');
    setEditInterests(
      normalizeInterestList(currentUser?.jobInterests, currentUser?.examInterest || '')
    );
  }, [currentUser?.qualification, currentUser?.location, currentUser?.jobInterests, currentUser?.examInterest]);

  const userQualification = currentUser?.qualification || 'any';
  const userLocation = currentUser?.location || 'all';
  const userInterests = useMemo(
    () => normalizeInterestList(currentUser?.jobInterests, currentUser?.examInterest || ''),
    [currentUser?.jobInterests, currentUser?.examInterest]
  );

  const interestId = normalizeCategoryId(currentUser?.examInterest || userInterests[0]);
  const interestLabel =
    userInterests.length > 1
      ? `${userInterests.length} Interests`
      : getExamInterestLabel(interestId);

  const hasAlertProfileFilter =
    userQualification !== 'any' || userLocation !== 'all' || userInterests.length > 0;

  useEffect(() => {
    setActiveUpdateTab('all');
  }, [interestId, userQualification, userLocation, userInterests.length]);

  useEffect(() => {
    if (!isBackendConfigured()) {
      setRemoteRecMap({});
      return undefined;
    }
    let mounted = true;
    fetchRecommendations({
      qualification: userQualification,
      location: userLocation,
      interests: userInterests,
      limit: 50,
    })
      .then((data) => {
        if (!mounted || !Array.isArray(data?.recommendations)) return;
        const map = {};
        for (const rec of data.recommendations) {
          if (rec?.job?.id) {
            map[rec.job.id] = {
              score: Number(rec.matchScore) || 0,
              tier: rec.matchTier || 'partial',
              reason: Array.isArray(rec.matchedReasons) ? rec.matchedReasons.slice(0, 2).join(' · ') : '',
            };
          }
        }
        setRemoteRecMap(map);
      })
      .catch(() => {
        if (mounted) setRemoteRecMap({});
      });
    return () => {
      mounted = false;
    };
  }, [userQualification, userLocation, userInterests]);

  const savedJobs = useMemo(
    () => jobs.filter((job) => savedJobIds.includes(job.id)),
    [jobs, savedJobIds]
  );

  const savedPortalItems = useMemo(() => {
    const tagged = [
      ...admitCards.map((item) => ({ ...item, sectionLabel: 'Admit Card', targetPage: 'Admit Card' })),
      ...results.map((item) => ({ ...item, sectionLabel: 'Results', targetPage: 'Results' })),
      ...answerKeys.map((item) => ({ ...item, sectionLabel: 'Answer Key', targetPage: 'Answer Key' })),
      ...syllabus.map((item) => ({ ...item, sectionLabel: 'Syllabus', targetPage: 'Syllabus' })),
    ];
    return tagged.filter((item) => savedJobIds.includes(item.id));
  }, [admitCards, results, answerKeys, syllabus, savedJobIds]);

  const totalSavedCount = savedJobs.length + savedPortalItems.length;

  const activeAlertsCount = useMemo(
    () => Object.values(prefs).filter(Boolean).length,
    [prefs]
  );

  const upcomingDeadlinesCount = useMemo(
    () => savedJobs.filter((job) => job.lastDate && job.lastDate.trim() !== '').length,
    [savedJobs]
  );

  // Gather active items matching the user's saved Qualification, Location, and Job Interests
  const allMatchedByCategory = useMemo(() => {
    const profileFilter = {
      qualification: userQualification,
      location: userLocation,
      jobInterests: userInterests,
    };
    const matchSection = (list) =>
      hasAlertProfileFilter
        ? matchJobsForAlertProfile(list, profileFilter).matched
        : list.filter((item) => matchesSubCategory(item, interestId));

    const jobItems = matchSection(jobs)
      .map((job) => {
        const matchInfo =
          remoteRecMap[job.id] || computeLocalJobMatchScore(job, profileFilter);
        return {
          id: `job-${job.id}`,
          section: 'Latest Jobs',
          tag: 'Latest Job',
          tagClass: 'text-emerald-700',
          badgeBg: 'bg-emerald-50 border-emerald-200/80',
          title: job.title,
          meta: `${job.vacancies} · Last Date: ${job.lastDate}`,
          matchScore: matchInfo.score,
          matchTier: matchInfo.tier,
          matchReason: matchInfo.reason,
          targetPage: 'Latest Jobs',
          job,
          officialUrl: job.officialUrl,
        };
      })
      .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

    const admitItems = admitCards
      .filter((item) =>
        userInterests.length > 0
          ? userInterests.some((cat) => matchesSubCategory(item, cat))
          : matchesSubCategory(item, interestId)
      )
      .map((item) => ({
        id: `admit-${item.id}`,
        section: 'Admit Card',
        tag: 'Admit Card',
        tagClass: 'text-light-primary',
        badgeBg: 'bg-blue-50 border-blue-200/80',
        title: item.title,
        meta: `${item.field1Label}: ${item.field1Value}`,
        targetPage: 'Admit Card',
        officialUrl: item.officialUrl,
      }));

    const resultItems = results
      .filter((item) =>
        userInterests.length > 0
          ? userInterests.some((cat) => matchesSubCategory(item, cat))
          : matchesSubCategory(item, interestId)
      )
      .map((item) => ({
        id: `result-${item.id}`,
        section: 'Results',
        tag: 'Result',
        tagClass: 'text-light-secondary',
        badgeBg: 'bg-indigo-50 border-indigo-200/80',
        title: item.title,
        meta: `${item.field1Label}: ${item.field1Value}`,
        targetPage: 'Results',
        officialUrl: item.officialUrl,
      }));

    const answerKeyItems = answerKeys
      .filter((item) =>
        userInterests.length > 0
          ? userInterests.some((cat) => matchesSubCategory(item, cat))
          : matchesSubCategory(item, interestId)
      )
      .map((item) => ({
        id: `key-${item.id}`,
        section: 'Answer Key',
        tag: 'Answer Key',
        tagClass: 'text-light-tertiary',
        badgeBg: 'bg-orange-50 border-orange-200/80',
        title: item.title,
        meta: `${item.field2Label}: ${item.field2Value}`,
        targetPage: 'Answer Key',
        officialUrl: item.officialUrl,
      }));

    const syllabusItems = syllabus
      .filter((item) =>
        userInterests.length > 0
          ? userInterests.some((cat) => matchesSubCategory(item, cat))
          : matchesSubCategory(item, interestId)
      )
      .map((item) => ({
        id: `syl-${item.id}`,
        section: 'Syllabus',
        tag: 'Syllabus',
        tagClass: 'text-slate-700',
        badgeBg: 'bg-slate-100 border-slate-200/90',
        title: item.title,
        meta: `${item.field1Label}: ${item.field1Value}`,
        targetPage: 'Syllabus',
        officialUrl: item.officialUrl,
      }));

    return {
      all: [...jobItems, ...admitItems, ...resultItems, ...answerKeyItems, ...syllabusItems],
      'Latest Jobs': jobItems,
      'Admit Card': admitItems,
      Results: resultItems,
      'Answer Key': answerKeyItems,
      Syllabus: syllabusItems,
    };
  }, [
    jobs,
    admitCards,
    results,
    answerKeys,
    syllabus,
    interestId,
    userQualification,
    userLocation,
    userInterests,
    hasAlertProfileFilter,
    remoteRecMap,
  ]);

  const handleSaveProfileClick = async (e) => {
    e.preventDefault();
    if (!onSaveAlertProfile) return;
    setProfileSaving(true);
    try {
      const result = await onSaveAlertProfile({
        qualification: editQual,
        location: editLocation,
        jobInterests: editInterests,
      });
      if (result?.ok !== false) {
        setProfileEditorOpen(false);
      }
    } finally {
      setProfileSaving(false);
    }
  };

  const visibleUpdates = allMatchedByCategory[activeUpdateTab] || [];

  const handleTogglePref = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    setPrefSaved(false);
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setPrefError('');
    setPrefSaved(false);
    const result = await updateUserMobileSettings({
      mobile: mobileInput,
      mobileAlertsOptIn,
      alertPrefs: prefs,
    });
    if (!result.ok) {
      setPrefError(result.message || 'Could not save mobile alert settings.');
      return;
    }
    writeStoredPrefs(currentUser?.email, prefs);
    onUserUpdated?.(result.user);
    if (onSavePreferences) {
      await onSavePreferences(prefs);
    }
    setPrefSaved(true);
    window.setTimeout(() => setPrefSaved(false), 3200);
  };

  const sampleMatchedJob = allMatchedByCategory['Latest Jobs']?.[0]?.job || jobs?.[0] || null;
  const sampleSmsText = sampleMatchedJob
    ? `AlphaBetaCareers Alert: ${sampleMatchedJob.title} | ${sampleMatchedJob.vacancies} | Last Date: ${sampleMatchedJob.lastDate}.`
    : 'AlphaBetaCareers Alert: New matching job card posted. Visit AlphaBetaCareers to apply.';

  const handleChangeEmailSubmit = async (e) => {
    e.preventDefault();
    setEmailFeedback(null);
    setEmailSubmitting(true);
    try {
      const result = await updateUserEmail({
        newEmail: newEmailInput,
        password: emailPasswordInput,
      });
      if (!result.ok) {
        setEmailFeedback({ type: 'error', text: result.message || 'Could not update email.' });
        return;
      }
      // Migrate alert preferences key to new email address
      writeStoredPrefs(result.user.email, prefs);
      setNewEmailInput('');
      setEmailPasswordInput('');
      setEmailFeedback({ type: 'success', text: result.message || 'Email updated successfully.' });
      setEmailFormOpen(false);
      onEmailChanged?.(result.user, result.previousEmail);
    } finally {
      setEmailSubmitting(false);
    }
  };

  const handleOpenUpdate = (item) => {
    if (item.job) {
      onViewJobDetails(item.job);
    } else {
      onNavigate(item.targetPage, { filterId: interestId, clearSearch: true });
    }
  };

  const handleToggleBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNotifStatus('Browser notifications are not supported in this browser.');
      return;
    }
    if (browserNotifOptIn) {
      setBrowserNotifOptIn(false);
      try { window.localStorage.setItem('abc_browser_notif_opt_in', '0'); } catch {}
      setBrowserNotifStatus('Browser alerts disabled for this device.');
      return;
    }
    try {
      const perm = await window.Notification.requestPermission();
      if (perm === 'granted') {
        setBrowserNotifOptIn(true);
        try { window.localStorage.setItem('abc_browser_notif_opt_in', '1'); } catch {}
        setBrowserNotifStatus('Enabled! You will see alerts while this portal tab is open.');
      } else {
        setBrowserNotifStatus('Notification permission was denied in browser settings.');
      }
    } catch {
      setBrowserNotifStatus('Could not enable browser notifications here.');
    }
  };

  const handleRequestEmailCode = async () => {
    setVerifyFeedback(null);
    setVerifyLoading(true);
    try {
      const res = await requestEmailVerification();
      if (!res.ok) {
        setVerifyFeedback({ type: 'error', text: res.message || 'Could not send code.' });
        return;
      }
      if (res.user) onUserUpdated?.(res.user);
      setVerifyOpen(true);
      const hint = res.devVerificationCode ? ` (Code: ${res.devVerificationCode})` : '';
      setVerifyFeedback({ type: 'success', text: `${res.message}${hint}` });
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleVerifyEmailSubmit = async (e) => {
    e.preventDefault();
    setVerifyFeedback(null);
    setVerifyLoading(true);
    try {
      const res = await verifyEmailAddress(verifyCodeInput);
      if (!res.ok) {
        setVerifyFeedback({ type: 'error', text: res.message || 'Verification failed.' });
        return;
      }
      setVerifyCodeInput('');
      setVerifyOpen(false);
      setVerifyFeedback({ type: 'success', text: res.message || 'Email verified!' });
      if (res.user) onUserUpdated?.(res.user);
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleDeleteAccountSubmit = async (e) => {
    e.preventDefault();
    setDeleteFeedback('');
    setDeleteLoading(true);
    try {
      const res = await deleteUserAccount(deletePassword);
      if (!res.ok) {
        setDeleteFeedback(res.message || 'Could not delete account.');
        return;
      }
      setDeletePassword('');
      setDeleteOpen(false);
      onAccountDeleted?.();
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!currentUser) return null;

  const displayName = currentUser.name || currentUser.email.split('@')[0];

  return (
    <main
      id="dashboard"
      className="flex-1 w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 py-5 sm:py-7 flex flex-col gap-6"
    >
      {/* Welcome & KPI Strip */}
      <section
        aria-label="Candidate Summary"
        className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#0f172a] via-[#1e3a70] to-[#2563eb] text-white flex items-center justify-center shrink-0 shadow-[0_6px_16px_-6px_rgba(15,23,42,0.45)] ring-2 ring-blue-100">
            <span className="font-headline text-[19px] sm:text-[21px] font-bold tracking-tight">
              {getInitials(currentUser)}
            </span>
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-[20px] sm:text-[22px] leading-[28px] font-bold text-light-on-surface truncate">
                Welcome, {displayName}
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-[11px] font-bold tracking-wide">
                {interestLabel}
              </span>
            </div>
            <p className="font-body text-xs text-light-on-surface-variant tabular-nums truncate">
              {currentUser.email}
              {currentUser.mobile ? ` · +91 ${currentUser.mobile}` : ''}
              {` · Updated ${formatToday()}`}
            </p>
            <p className="font-body text-xs text-slate-600">
              <span>{getQualificationLabel(userQualification)}</span>
              <span aria-hidden="true"> · </span>
              <span>{userLocation === 'all' ? 'All India' : getStateLabel(userLocation)}</span>
              {userInterests.length > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {userInterests.map((id) => getExamInterestLabel(id)).join(', ')}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-2.5 sm:gap-3.5 shrink-0">
          <div className="rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/50 px-3.5 sm:px-4 py-2.5 flex flex-col">
            <dt className="font-body text-[11px] sm:text-xs text-light-on-surface-variant whitespace-nowrap">
              Saved Items
            </dt>
            <dd className="font-title text-[19px] font-bold text-light-primary tabular-nums mt-0.5">
              {totalSavedCount}
            </dd>
          </div>
          <div className="rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/50 px-3.5 sm:px-4 py-2.5 flex flex-col">
            <dt className="font-body text-[11px] sm:text-xs text-light-on-surface-variant whitespace-nowrap">
              Active Alerts
            </dt>
            <dd className="font-title text-[19px] font-bold text-success tabular-nums mt-0.5">
              {activeAlertsCount}
            </dd>
          </div>
          <div className="rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/50 px-3.5 sm:px-4 py-2.5 flex flex-col">
            <dt className="font-body text-[11px] sm:text-xs text-light-on-surface-variant whitespace-nowrap">
              Deadlines
            </dt>
            <dd className="font-title text-[19px] font-bold text-light-tertiary tabular-nums mt-0.5">
              {upcomingDeadlinesCount}
            </dd>
          </div>
        </dl>
      </section>

      {/* Matched Active Updates & Jobs for Selected Category (Full Width) */}
      <section
        aria-label="Matched Updates"
        className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-4 sm:p-5 lg:p-6 flex flex-col gap-4"
        style={{ animationDelay: '40ms' }}
      >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2 min-w-0">
                <Megaphone className="w-5 h-5 text-light-primary shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <h2 className="font-title text-[17px] sm:text-[18px] leading-[24px] font-bold text-light-on-surface truncate">
                  Matched Updates for {interestLabel}
                </h2>
              </div>

              {/* Quick Edit Alert Profile */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setProfileEditorOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-light-primary/60 hover:text-light-primary font-label text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{profileEditorOpen ? 'Close Profile' : 'Edit Alert Profile'}</span>
                </button>
              </div>
            </div>

            {profileEditorOpen && (
              <form
                onSubmit={handleSaveProfileClick}
                className="auth-panel-motion rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col gap-3.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="dash-qual" className="inline-flex items-center gap-1 font-label text-xs font-semibold text-slate-700">
                      <GraduationCap className="w-3.5 h-3.5 text-[#004ac6]" aria-hidden="true" />
                      <span>Qualification</span>
                    </label>
                    <select
                      id="dash-qual"
                      value={editQual}
                      onChange={(e) => setEditQual(e.target.value)}
                      className="h-9.5 px-2.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                    >
                      {QUALIFICATION_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor="dash-loc" className="inline-flex items-center gap-1 font-label text-xs font-semibold text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-[#004ac6]" aria-hidden="true" />
                      <span>Location</span>
                    </label>
                    <select
                      id="dash-loc"
                      value={editLocation}
                      onChange={(e) => setEditLocation(e.target.value)}
                      className="h-9.5 px-2.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                    >
                      {INDIA_STATES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.id === 'all' ? 'All India / Any State' : st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <fieldset className="flex flex-col gap-1.5">
                  <legend className="inline-flex items-center gap-1 font-label text-xs font-semibold text-slate-700">
                    <Target className="w-3.5 h-3.5 text-[#004ac6]" aria-hidden="true" />
                    <span>Job Interests</span>
                  </legend>
                  <div className="flex flex-wrap gap-1.5">
                    {JOB_INTEREST_OPTIONS.map((opt) => {
                      const selected = editInterests.includes(opt.id);
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setEditInterests((prev) =>
                              prev.includes(opt.id)
                                ? prev.filter((item) => item !== opt.id)
                                : [...prev, opt.id]
                            )
                          }
                          className={`inline-flex items-center gap-1 h-7.5 px-2.5 rounded-md border font-label text-[11px] font-semibold transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#004ac6] border-[#004ac6] text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-[#004ac6]/50 hover:text-[#004ac6]'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} aria-hidden="true" />}
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="h-9 px-4 rounded-lg bg-[#004ac6] hover:bg-[#003da5] text-white font-label text-xs font-semibold disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {profileSaving ? 'Saving...' : 'Save Alert Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditQual('any');
                      setEditLocation('all');
                      setEditInterests([]);
                    }}
                    className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 font-label text-xs font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              </form>
            )}

            {/* Section Filter Tabs with Live Counts */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {UPDATE_TABS.map((tab) => {
                const count = allMatchedByCategory[tab.id]?.length || 0;
                const isSelected = activeUpdateTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveUpdateTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-xs font-semibold whitespace-nowrap shrink-0 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1e3a70] text-white border-[#1e3a70] shadow-[0_2px_6px_rgba(30,58,112,0.2)]'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-light-primary/50 hover:text-light-primary hover:bg-blue-50/50'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-[1px] rounded-full text-[10.5px] tabular-nums ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {visibleUpdates.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-stretch">
                  {visibleUpdates.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenUpdate(item)}
                      className="group h-full text-left rounded-lg bg-light-surface-container-low/65 px-3.5 py-2.5 border border-light-outline-variant/55 hover:border-light-primary/60 hover:bg-[#eef3ff] transition-[background-color,border-color] duration-150 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span
                            className={`shrink-0 inline-flex items-center px-1.5 py-[1px] rounded border font-label text-[10px] font-bold uppercase tracking-wide ${item.tagClass} ${item.badgeBg}`}
                          >
                            {item.tag}
                          </span>
                          {typeof item.matchScore === 'number' && (
                            <span
                              title={item.matchReason || 'Deterministic match score'}
                              className={`shrink-0 inline-flex items-center gap-0.5 px-1.5 py-[1px] rounded border font-label text-[10px] font-bold tabular-nums ${
                                item.matchTier === 'strong'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : item.matchTier === 'good'
                                  ? 'bg-blue-50 text-blue-800 border-blue-200'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                              {item.matchScore}% Match
                            </span>
                          )}
                          <span className="font-body text-[11px] text-light-on-surface-variant tabular-nums truncate">
                            {item.meta}
                          </span>
                        </div>
                        <span className="font-title text-[13.5px] leading-[18px] font-semibold text-light-on-surface group-hover:text-light-primary transition-colors truncate">
                          {item.title}
                        </span>
                        {item.matchReason && (
                          <span className="font-body text-[10.5px] text-slate-500 truncate">
                            {item.matchReason}
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 font-label text-[11.5px] font-semibold text-light-primary whitespace-nowrap">
                        <span className="hidden sm:inline">{item.job ? 'View Details' : 'Open'}</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>

                {activeUpdateTab !== 'all' && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(activeUpdateTab, {
                          filterId: interestId,
                          clearSearch: true,
                        })
                      }
                      className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-light-primary hover:underline cursor-pointer"
                    >
                      <span>
                        Open All {interestId === 'all' ? '' : `${interestLabel} `}{activeUpdateTab}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-lg bg-light-surface-container-low/65 border border-dashed border-light-outline-variant p-6 text-center flex flex-col items-center gap-2.5">
                <p className="font-title text-sm font-semibold text-light-on-surface">
                  No active {activeUpdateTab === 'all' ? 'updates' : activeUpdateTab.toLowerCase()} in {interestLabel} right now
                </p>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Switch to All Govt Exams or choose another category above to explore active notifications.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                  {activeUpdateTab !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setActiveUpdateTab('all')}
                      className="h-8.5 px-3.5 rounded-lg border border-light-outline-variant bg-white text-light-on-surface font-label text-xs font-semibold hover:border-light-primary/50 hover:text-light-primary transition-colors cursor-pointer"
                    >
                      Show All Sections in {interestLabel}
                    </button>
                  )}
                  {interestId !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onSelectInterest?.('all')}
                      className="h-8.5 px-3.5 rounded-lg bg-light-primary hover:bg-light-primary-container text-white font-label text-xs font-semibold transition-colors cursor-pointer"
                    >
                      View All Govt Exams
                    </button>
                  )}
                </div>
              </div>
            )}
      </section>

      {/* Main 2-Column Lower Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Saved Jobs & Applications */}
          <section
            id="saved-items"
            aria-label="Saved Jobs and Applications"
            className="scroll-mt-36 card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col gap-4"
            style={{ animationDelay: '90ms' }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-2.5">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-light-primary" strokeWidth={2.2} aria-hidden="true" />
                <h2 className="font-title text-[17px] sm:text-[18px] leading-[24px] font-bold text-light-on-surface">
                  Saved Jobs &amp; Applications
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate('Latest Jobs', {
                    filterId: interestId,
                    clearSearch: true,
                  })
                }
                className="font-label text-xs font-semibold text-light-primary hover:underline cursor-pointer whitespace-nowrap"
              >
                {interestId === 'all' ? 'Browse All Jobs' : `Browse ${interestLabel} Jobs`}
              </button>
            </div>

            {totalSavedCount > 0 ? (
              <div className="flex flex-col divide-y divide-light-outline-variant/70">
                {savedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-[11px] font-bold text-light-primary uppercase tracking-wide">
                        {job.organization}
                      </span>
                      <button
                        type="button"
                        onClick={() => onViewJobDetails(job)}
                        className="text-left font-title text-[15px] leading-[20px] font-semibold text-light-on-surface hover:text-light-primary transition-colors cursor-pointer"
                      >
                        {job.title}
                      </button>
                      <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                        {job.vacancies} · Last Date:{' '}
                        <span className={job.lastDateError ? 'text-light-error font-medium' : ''}>
                          {job.lastDate}
                        </span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={job.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 h-8.5 px-3.5 rounded-lg bg-light-primary hover:bg-light-primary-container text-white font-label text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onViewJobDetails(job)}
                        className="inline-flex items-center h-8.5 px-3 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-xs font-semibold hover:bg-light-surface-container-low hover:border-light-primary/40 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSaveJob(job.id)}
                        title="Remove from saved"
                        aria-label={`Remove ${job.title} from saved jobs`}
                        className="inline-flex items-center justify-center w-8.5 h-8.5 rounded-lg border border-light-outline-variant text-slate-500 hover:border-light-error hover:text-light-error hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      >
                        <BookmarkX className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
                {savedPortalItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-[11px] font-bold text-light-primary uppercase tracking-wide">
                        {item.sectionLabel} · {item.organization}
                      </span>
                      <span className="font-title text-[15px] leading-[20px] font-semibold text-light-on-surface">
                        {item.title}
                      </span>
                      <span className="font-body text-xs text-light-on-surface-variant tabular-nums">
                        {item.field1Label}: {item.field1Value}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <a
                        href={item.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 h-8.5 px-3.5 rounded-lg bg-light-primary hover:bg-light-primary-container text-white font-label text-xs font-semibold transition-colors whitespace-nowrap"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onToggleSaveJob(item.id)}
                        title="Remove from saved"
                        aria-label={`Remove ${item.title} from saved`}
                        className="inline-flex items-center justify-center w-8.5 h-8.5 rounded-lg border border-light-outline-variant text-slate-500 hover:border-light-error hover:text-light-error hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      >
                        <BookmarkX className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-light-surface-container-low/65 border border-dashed border-light-outline-variant p-6 text-center flex flex-col items-center gap-2.5">
                <Bookmark className="w-6 h-6 text-light-primary/65" strokeWidth={1.8} aria-hidden="true" />
                <div>
                  <p className="font-title text-sm font-semibold text-light-on-surface">
                    No saved jobs yet
                  </p>
                  <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
                    Tap the bookmark icon on any job card or details page to track deadlines here.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('Latest Jobs', {
                      filterId: interestId,
                      clearSearch: true,
                    })
                  }
                  className="mt-1 inline-flex items-center h-9 px-4 rounded-lg bg-light-primary hover:bg-light-primary-container text-white font-label text-xs font-semibold transition-colors cursor-pointer"
                >
                  {interestId === 'all' ? 'Explore Latest Jobs' : `Explore ${interestLabel} Jobs`}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column */}
        <aside className="flex flex-col gap-6">
          {/* Quick Category Pages */}
          <section
            aria-label="Quick Access Pages"
            className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col gap-3"
            style={{ animationDelay: '70ms' }}
          >
            <h2 className="font-title text-[15px] font-bold text-light-on-surface border-b border-light-outline-variant pb-2">
              Explore {interestId === 'all' ? 'All Exams' : interestLabel}
            </h2>
            <div className="flex flex-col gap-1.5">
              {UPDATE_TABS.filter((tab) => tab.id !== 'all').map((tab) => {
                const count = allMatchedByCategory[tab.id]?.length || 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      onNavigate(tab.id, {
                        filterId: interestId,
                        clearSearch: true,
                      })
                    }
                    className="w-full h-9.5 px-3 rounded-lg bg-light-surface-container-low/65 hover:bg-[#eef3ff] border border-transparent hover:border-light-primary/35 flex items-center justify-between text-xs font-label font-semibold text-light-on-surface hover:text-light-primary transition-colors cursor-pointer"
                  >
                    <span>{tab.label}</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200/80 text-[10.5px] font-bold text-slate-600 tabular-nums">
                        {count}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Mobile Alert Settings */}
          <section
            aria-label="Mobile Alert Settings"
            className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col gap-4"
            style={{ animationDelay: '110ms' }}
          >
            <div className="flex items-center gap-2 border-b border-light-outline-variant pb-2.5">
              <BellRing className="w-5 h-5 text-light-primary" strokeWidth={2.2} aria-hidden="true" />
              <h2 className="font-title text-[17px] leading-[24px] font-bold text-light-on-surface">
                Mobile Alert Settings
              </h2>
            </div>

            {prefSaved && (
              <div
                role="status"
                className="auth-panel-motion rounded-lg bg-success-container text-on-success-container border border-success/20 px-3 py-2 flex items-center gap-2 font-body text-xs font-medium"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Alert preferences saved.</span>
              </div>
            )}

            {prefError && (
              <div
                role="alert"
                className="auth-panel-motion rounded-lg bg-light-error-container text-light-on-error-container border border-light-error/25 px-3 py-2 font-body text-xs font-medium"
              >
                {prefError}
              </div>
            )}

            <form className="flex flex-col gap-2" onSubmit={handleSavePreferences}>
              {/* Mobile Number & SMS Opt-in */}
              <div className="flex flex-col gap-1.5 pb-2 border-b border-slate-100">
                <label
                  htmlFor="dash-mobile-alerts"
                  className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-slate-700"
                >
                  <Phone className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  <span>Mobile Number for Job Alerts</span>
                </label>
                <div className="flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20">
                  <span className="inline-flex items-center h-9.5 px-2.5 bg-slate-50 border-r border-slate-200 font-label text-xs font-semibold text-slate-600 tabular-nums">
                    +91
                  </span>
                  <input
                    id="dash-mobile-alerts"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={mobileInput}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setMobileInput(digits);
                      setPrefSaved(false);
                      setPrefError('');
                      if (digits.length === 10 && !mobileInput) {
                        setMobileAlertsOptIn(true);
                      }
                    }}
                    placeholder="10-digit mobile number"
                    className="flex-1 h-9.5 px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none tabular-nums"
                  />
                </div>
                <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer select-none">
                  <span className="font-body text-xs text-slate-700">
                    Receive SMS when matching job is posted
                  </span>
                  <input
                    type="checkbox"
                    checked={mobileAlertsOptIn}
                    onChange={(e) => {
                      setMobileAlertsOptIn(e.target.checked);
                      setPrefSaved(false);
                    }}
                    className="w-4 h-4 rounded border-slate-300 text-light-primary focus:ring-light-primary cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-0.5">
                {ALERT_OPTIONS.map((option) => (
                  <label
                    key={option.key}
                    className="flex items-center justify-between gap-3 py-1.5 px-1 rounded-md hover:bg-light-surface-container-low/60 transition-colors cursor-pointer select-none"
                  >
                    <span className="font-body text-[13px] text-light-on-surface">
                      {option.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(prefs[option.key])}
                      onChange={() => handleTogglePref(option.key)}
                      className="w-4 h-4 rounded border-slate-300 text-light-primary focus:ring-light-primary cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              {/* SMS Message Preview */}
              <div className="mt-1 rounded-lg bg-slate-50 border border-slate-200 p-2.5 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 font-label text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                  <Smartphone className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  <span>Sample Mobile Message</span>
                </span>
                <p className="font-body text-[11.5px] leading-[16px] text-slate-700">
                  {sampleSmsText}
                </p>
              </div>

              <button
                type="submit"
                className="btn-shine w-full h-10 mt-2 rounded-lg bg-gradient-to-r from-[#003da5] to-[#2563eb] text-white font-label text-xs font-semibold shadow-[0_2px_8px_rgba(0,74,198,0.22)] hover:shadow-[0_6px_16px_rgba(37,99,235,0.32)] active:scale-[0.985] transition-all cursor-pointer"
              >
                Save Mobile Alert Settings
              </button>
              <p className="mt-1 font-body text-[11px] leading-[16px] text-slate-500">
                When a new matching job card is posted, the backend automatically sends an SMS to opted-in mobile numbers once Fast2SMS or Twilio keys are connected (currently in development preview mode).
              </p>

              <div className="mt-2 pt-2.5 border-t border-slate-100 flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleBrowserNotifications}
                  className={`w-full h-9 px-3 rounded-lg border font-label text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    browserNotifOptIn
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-light-primary/50 hover:text-light-primary'
                  }`}
                >
                  <span>{browserNotifOptIn ? 'Browser Alerts Enabled' : 'Enable Browser Alerts'}</span>
                  <BellRing className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
                {browserNotifStatus && (
                  <p role="status" className="font-body text-[11px] text-slate-600">
                    {browserNotifStatus}
                  </p>
                )}
              </div>
            </form>
          </section>

          {/* Account Actions */}
          <section
            aria-label="Account Actions"
            className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col gap-2.5"
            style={{ animationDelay: '150ms' }}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <h2 className="font-title text-[15px] font-bold text-light-on-surface">
                Account
              </h2>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-[10px] font-bold border ${
                  currentUser.emailVerified
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                {currentUser.emailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>

            {!currentUser.emailVerified && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={verifyLoading}
                  onClick={handleRequestEmailCode}
                  className="w-full h-9.5 px-4 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 font-label text-xs font-semibold inline-flex items-center justify-between hover:bg-amber-100 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <span>{verifyLoading ? 'Sending code...' : 'Verify Email Address'}</span>
                  <ShieldCheck className="w-4 h-4 text-amber-700" strokeWidth={2} aria-hidden="true" />
                </button>
                {verifyFeedback && (
                  <p
                    role="status"
                    className={`font-body text-[11px] font-medium ${
                      verifyFeedback.type === 'error' ? 'text-light-error' : 'text-emerald-700'
                    }`}
                  >
                    {verifyFeedback.text}
                  </p>
                )}
                {verifyOpen && (
                  <form
                    onSubmit={handleVerifyEmailSubmit}
                    className="auth-panel-motion rounded-lg bg-slate-50 border border-slate-200 p-3 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={verifyCodeInput}
                      onChange={(e) => setVerifyCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="6-digit code"
                      aria-label="Email verification code"
                      className="flex-1 h-8.5 px-2.5 rounded-md bg-white border border-slate-300 text-xs tabular-nums focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                    />
                    <button
                      type="submit"
                      disabled={verifyLoading}
                      className="h-8.5 px-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-label text-xs font-semibold disabled:opacity-60 cursor-pointer"
                    >
                      Verify
                    </button>
                  </form>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setEmailFormOpen((prev) => !prev);
                setEmailFeedback(null);
              }}
              className="w-full h-10 px-4 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-xs font-semibold inline-flex items-center justify-between hover:bg-light-surface-container-low hover:border-light-primary/40 transition-colors cursor-pointer"
            >
              <span>Change Email</span>
              <Mail className="w-4 h-4 text-light-primary" strokeWidth={2} aria-hidden="true" />
            </button>

            {emailFormOpen && (
              <form
                onSubmit={handleChangeEmailSubmit}
                className="auth-panel-motion rounded-lg bg-slate-50 border border-slate-200 p-3 flex flex-col gap-2.5"
              >
                <div className="flex flex-col gap-1">
                  <label htmlFor="dash-new-email" className="font-label text-[11px] font-semibold text-slate-700">
                    New Email Address
                  </label>
                  <input
                    id="dash-new-email"
                    type="email"
                    value={newEmailInput}
                    onChange={(e) => setNewEmailInput(e.target.value)}
                    placeholder="new@example.com"
                    autoComplete="email"
                    className="w-full h-9 px-3 rounded-md bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="dash-email-pass" className="font-label text-[11px] font-semibold text-slate-700">
                    Current Password
                  </label>
                  <input
                    id="dash-email-pass"
                    type="password"
                    value={emailPasswordInput}
                    onChange={(e) => setEmailPasswordInput(e.target.value)}
                    placeholder="Confirm password"
                    autoComplete="current-password"
                    className="w-full h-9 px-3 rounded-md bg-white border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                  />
                </div>
                {emailFeedback && (
                  <p
                    role="status"
                    className={`font-body text-[11px] font-medium ${
                      emailFeedback.type === 'error' ? 'text-light-error' : 'text-emerald-700'
                    }`}
                  >
                    {emailFeedback.text}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="submit"
                    disabled={emailSubmitting}
                    className="flex-1 h-8.5 rounded-md bg-light-primary hover:bg-light-primary-container text-white font-label text-[11.5px] font-semibold disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {emailSubmitting ? 'Updating...' : 'Update Email'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailFormOpen(false);
                      setEmailFeedback(null);
                    }}
                    className="h-8.5 px-3 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 font-label text-[11.5px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <button
              type="button"
              onClick={onChangePassword}
              className="w-full h-10 px-4 rounded-lg border border-light-outline-variant text-light-on-surface font-label text-xs font-semibold inline-flex items-center justify-between hover:bg-light-surface-container-low hover:border-light-primary/40 transition-colors cursor-pointer"
            >
              <span>Change Password</span>
              <KeyRound className="w-4 h-4 text-light-primary" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="w-full h-10 px-4 rounded-lg border border-light-outline-variant text-light-error font-label text-xs font-semibold inline-flex items-center justify-between hover:bg-light-error-container/60 hover:border-light-error/50 transition-colors cursor-pointer"
            >
              <span>Sign Out</span>
              <LogOut className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setDeleteOpen((prev) => !prev);
                setDeleteFeedback('');
              }}
              className="w-full h-9 px-4 rounded-lg border border-red-200/80 bg-white text-red-700 font-label text-[11.5px] font-semibold inline-flex items-center justify-between hover:bg-red-50 hover:border-red-300 transition-colors cursor-pointer"
            >
              <span>Delete Account</span>
              <Trash2 className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            </button>

            {deleteOpen && (
              <form
                onSubmit={handleDeleteAccountSubmit}
                className="auth-panel-motion rounded-lg bg-red-50/70 border border-red-200 p-3 flex flex-col gap-2"
              >
                <p className="font-body text-[11px] text-red-900">
                  This permanently deletes your profile and saved items. Enter your current password to confirm.
                </p>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Current password"
                  aria-label="Current password to confirm account deletion"
                  autoComplete="current-password"
                  className="w-full h-8.5 px-2.5 rounded-md bg-white border border-red-200 text-xs focus:outline-none focus:border-red-400 focus:ring-2 focus:ring-red-200"
                />
                {deleteFeedback && (
                  <p role="alert" className="font-body text-[11px] font-medium text-red-700">
                    {deleteFeedback}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={deleteLoading}
                    className="flex-1 h-8 rounded-md bg-red-600 hover:bg-red-700 text-white font-label text-[11px] font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {deleteLoading ? 'Deleting...' : 'Permanently Delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteOpen(false);
                      setDeletePassword('');
                      setDeleteFeedback('');
                    }}
                    className="h-8 px-2.5 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-100 font-label text-[11px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
