/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  fetchAdmitCards,
  fetchAnswerKeys,
  fetchJobs,
  fetchResults,
  fetchSyllabus,
  fetchUpdates,
  getStoredSession,
  logoutAccount,
  syncUserPreferences,
  updateUserAlertProfile,
  updateUserExamInterest,
} from './api/client.js';
import CategoryNav from './components/CategoryNav.jsx';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import {
  ADMIT_CARDS_DATA,
  ADMIT_CARD_FILTERS,
  ANSWER_KEYS_DATA,
  ANSWER_KEY_FILTERS,
  JOBS_DATA,
  JOB_SECTORS,
  NAV_ITEMS,
  RESULTS_DATA,
  RESULT_FILTERS,
  SUB_NAV_CATEGORIES,
  SYLLABUS_DATA,
  SYLLABUS_FILTERS,
  getJobHref,
  getPortalItemHref,
  normalizeCategoryId,
  toUrlSlug,
} from './data/portalData.js';
import AdmitCardPage from './pages/AdmitCardPage.jsx';
import AnswerKeyPage from './pages/AnswerKeyPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import FeaturedAlertsPage, { buildFeaturedAlerts } from './pages/FeaturedAlertsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import InfoPage from './pages/InfoPage.jsx';
import JobDetailsPage from './pages/JobDetailsPage.jsx';
import LatestJobsPage from './pages/LatestJobsPage.jsx';
import PortalItemDetailsPage from './pages/PortalItemDetailsPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import SyllabusPage from './pages/SyllabusPage.jsx';
import PhotoToolsPage from './pages/PhotoToolsPage.jsx';
import ToolsPage from './pages/ToolsPage.jsx';

const SAVED_JOBS_STORAGE_KEY = 'abc_saved_jobs_v1';
const SELECTED_STATE_STORAGE_KEY = 'abc_selected_state_v1';
const PENDING_ALERT_PROFILE_KEY = 'abc_pending_alert_profile_v1';

function readPendingAlertProfile() {
  try {
    const raw = window.sessionStorage.getItem(PENDING_ALERT_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      qualification: String(parsed.qualification || 'any'),
      location: String(parsed.location || 'all'),
      jobInterests: Array.isArray(parsed.jobInterests) ? parsed.jobInterests.slice(0, 20) : [],
    };
  } catch {
    return null;
  }
}

function writePendingAlertProfile(profile) {
  try {
    if (!profile) {
      window.sessionStorage.removeItem(PENDING_ALERT_PROFILE_KEY);
      return;
    }
    window.sessionStorage.setItem(
      PENDING_ALERT_PROFILE_KEY,
      JSON.stringify({
        qualification: String(profile.qualification || 'any'),
        location: String(profile.location || 'all'),
        jobInterests: Array.isArray(profile.jobInterests) ? profile.jobInterests.slice(0, 20) : [],
      })
    );
  } catch {
    // Ignore storage errors.
  }
}

function readSelectedState() {
  try {
    return window.localStorage.getItem(SELECTED_STATE_STORAGE_KEY) || 'all';
  } catch {
    return 'all';
  }
}

function writeSelectedState(stateId) {
  try {
    window.localStorage.setItem(SELECTED_STATE_STORAGE_KEY, stateId);
  } catch {
    // Ignore storage quota errors.
  }
}

const SUB_NAV_CONFIG = {
  Home: { items: SUB_NAV_CATEGORIES, label: 'Browse exams by category' },
  'Latest Jobs': { items: JOB_SECTORS, label: 'Filter Latest Jobs by sector' },
  'Admit Card': { items: ADMIT_CARD_FILTERS, label: 'Filter Admit Cards by conducting body' },
  Results: { items: RESULT_FILTERS, label: 'Filter Results by conducting body' },
  'Answer Key': { items: ANSWER_KEY_FILTERS, label: 'Filter Answer Keys by conducting body' },
  Syllabus: { items: SYLLABUS_FILTERS, label: 'Filter Syllabus by exam category' },
};

const AUTH_MODES = ['login', 'register', 'forgot-password'];

function makeSubFilters(categoryId = 'all') {
  const normalized = normalizeCategoryId(categoryId);
  return {
    Home: 'all',
    'Latest Jobs': normalized,
    'Admit Card': normalized,
    Results: normalized,
    'Answer Key': normalized,
    Syllabus: normalized,
  };
}

function readSavedJobs(email) {
  if (!email) return [];
  try {
    const raw = window.localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw);
    const list = map[email.toLowerCase()];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeSavedJobs(email, ids) {
  if (!email) return;
  try {
    const raw = window.localStorage.getItem(SAVED_JOBS_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[email.toLowerCase()] = ids;
    window.localStorage.setItem(SAVED_JOBS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors.
  }
}

const SECTION_SLUG_TO_PAGE = {
  'admit-card': 'Admit Card',
  results: 'Results',
  'answer-key': 'Answer Key',
  syllabus: 'Syllabus',
};

function parseHash() {
  const raw = (window.location.hash || '').replace(/^#/, '');
  if (raw.startsWith('job/')) {
    return {
      page: 'Latest Jobs',
      jobId: raw.slice('job/'.length),
      portalItem: null,
      infoPage: null,
      authMode: null,
    };
  }
  if (raw.startsWith('job-details/')) {
    return {
      page: 'Latest Jobs',
      jobId: raw.slice('job-details/'.length),
      portalItem: null,
      infoPage: null,
      authMode: null,
    };
  }
  if (raw.startsWith('item-details/')) {
    const rest = raw.slice('item-details/'.length);
    const slashIdx = rest.indexOf('/');
    if (slashIdx > 0) {
      const slug = rest.slice(0, slashIdx).toLowerCase();
      const itemId = rest.slice(slashIdx + 1);
      const sectionName = SECTION_SLUG_TO_PAGE[slug];
      if (sectionName && itemId) {
        return {
          page: sectionName,
          jobId: null,
          portalItem: { sectionName, id: itemId },
          infoPage: null,
          authMode: null,
        };
      }
    }
  }
  const slashIdx = raw.indexOf('/');
  if (slashIdx > 0) {
    const secSlug = raw.slice(0, slashIdx).toLowerCase();
    const itemSlug = raw.slice(slashIdx + 1);
    const sectionName = SECTION_SLUG_TO_PAGE[secSlug];
    if (sectionName && itemSlug) {
      return {
        page: sectionName,
        jobId: null,
        portalItem: { sectionName, id: itemSlug },
        infoPage: null,
        authMode: null,
      };
    }
  }
  const lower = raw.toLowerCase();
  if (
    lower === 'disclaimer' ||
    lower === 'privacy' ||
    lower === 'about' ||
    lower === 'contact' ||
    lower === 'terms' ||
    lower === '404' ||
    lower === 'not-found'
  ) {
    const key = lower === '404' ? 'not-found' : lower;
    return { page: 'Info', jobId: null, portalItem: null, infoPage: key, authMode: null };
  }
  if (lower === 'featured-alerts') {
    return {
      page: 'Featured Alerts',
      jobId: null,
      portalItem: null,
      infoPage: null,
      authMode: null,
    };
  }
  if (lower === 'dashboard') {
    return { page: 'Home', jobId: null, portalItem: null, infoPage: null, authMode: null };
  }
  if (AUTH_MODES.includes(lower)) {
    return { page: 'Auth', jobId: null, portalItem: null, infoPage: null, authMode: lower };
  }
  const match = NAV_ITEMS.find((item) => item.slug === lower);
  if (match) {
    return {
      page: match.name,
      jobId: null,
      portalItem: null,
      infoPage: null,
      authMode: null,
    };
  }
  if (lower) {
    return {
      page: 'Info',
      jobId: null,
      portalItem: null,
      infoPage: 'not-found',
      authMode: null,
    };
  }
  return {
    page: 'Home',
    jobId: null,
    portalItem: null,
    infoPage: null,
    authMode: null,
  };
}

export default function App() {
  const initialRoute = parseHash();
  const initialSession = getStoredSession();
  const [activePage, setActivePage] = useState(initialRoute.page);
  const [selectedJobId, setSelectedJobId] = useState(initialRoute.jobId);
  const [selectedPortalItem, setSelectedPortalItem] = useState(initialRoute.portalItem);
  const [infoPageKey, setInfoPageKey] = useState(initialRoute.infoPage || 'disclaimer');
  const [authMode, setAuthMode] = useState(initialRoute.authMode || 'login');
  const [subFilters, setSubFilters] = useState(() =>
    makeSubFilters(initialSession?.examInterest || 'all')
  );
  const [selectedState, setSelectedState] = useState(() => readSelectedState());
  const [selectedQualification, setSelectedQualification] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loginHighlight, setLoginHighlight] = useState(false);
  const [currentUser, setCurrentUser] = useState(initialSession);
  const [savedJobIds, setSavedJobIds] = useState(() =>
    readSavedJobs(initialSession?.email)
  );
  const [authFeedback, setAuthFeedback] = useState(null);
  const [pendingAlertProfile, setPendingAlertProfile] = useState(() =>
    readPendingAlertProfile()
  );
  const [toast, setToast] = useState(null);

  const [jobs, setJobs] = useState(JOBS_DATA);
  const [admitCards, setAdmitCards] = useState(ADMIT_CARDS_DATA);
  const [results, setResults] = useState(RESULTS_DATA);
  const [answerKeys, setAnswerKeys] = useState(ANSWER_KEYS_DATA);
  const [syllabus, setSyllabus] = useState(SYLLABUS_DATA);
  const [updates, setUpdates] = useState([]);

  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleHashChange = () => {
      const next = parseHash();
      setActivePage(next.page);
      setSelectedJobId(next.jobId);
      setSelectedPortalItem(next.portalItem);
      if (next.infoPage) setInfoPageKey(next.infoPage);
      if (next.authMode) setAuthMode(next.authMode);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    setSavedJobIds(readSavedJobs(currentUser?.email));
  }, [currentUser?.email]);

  useEffect(() => {
    const canonicalEl = document.getElementById('canonical-link');
    if (canonicalEl && typeof window !== 'undefined') {
      canonicalEl.setAttribute('href', `${window.location.origin}${window.location.pathname}`);
    }
  }, [activePage, selectedJobId, selectedPortalItem, infoPageKey]);

  useEffect(() => {
    let mounted = true;
    const mergeWithDefaults = (apiList, fallbackList) => {
      if (!Array.isArray(apiList) || apiList.length === 0) return fallbackList;
      const seenIds = new Set(apiList.map((row) => String(row.id || '').trim()));
      const seenTitles = new Set(
        apiList.map((row) => String(row.title || '').trim().toLowerCase())
      );
      const extras = fallbackList.filter((item) => {
        const idKey = String(item.id || '').trim();
        const titleKey = String(item.title || '').trim().toLowerCase();
        return !seenIds.has(idKey) && !seenTitles.has(titleKey);
      });
      return [...apiList, ...extras];
    };
    const sync = (fetcher, setter, fallbackList) => {
      fetcher()
        .then((data) => {
          if (mounted && data) {
            setter(fallbackList ? mergeWithDefaults(data, fallbackList) : data);
          }
        })
        .catch(() => {
          // Keep built-in portal records when Flask API is offline.
        });
    };

    sync(fetchJobs, setJobs, JOBS_DATA);
    sync(fetchAdmitCards, setAdmitCards, ADMIT_CARDS_DATA);
    sync(fetchResults, setResults, RESULTS_DATA);
    sync(fetchAnswerKeys, setAnswerKeys, ANSWER_KEYS_DATA);
    sync(fetchSyllabus, setSyllabus, SYLLABUS_DATA);
    sync(fetchUpdates, setUpdates, null);

    return () => {
      mounted = false;
    };
  }, []);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  const navigateTo = (pageName, options = {}) => {
    const target = NAV_ITEMS.find((item) => item.name === pageName) || NAV_ITEMS[0];
    if (options.clearSearch) {
      setSearchQuery('');
    }
    if (options.filterId && SUB_NAV_CONFIG[target.name]) {
      const nextFilter = normalizeCategoryId(options.filterId);
      setSubFilters((prev) => ({
        ...prev,
        [target.name]: nextFilter,
      }));
      if (nextFilter !== 'state-govt') {
        setSelectedState('all');
        writeSelectedState('all');
      }
    }
    setActivePage(target.name);
    setSelectedJobId(null);
    setSelectedPortalItem(null);
    if (window.location.hash !== target.href) {
      window.history.pushState(null, '', target.href);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInfo = (pageKey = 'disclaimer') => {
    const allowedInfoKeys = ['disclaimer', 'privacy', 'about', 'contact', 'terms', 'not-found'];
    const normalized = allowedInfoKeys.includes(pageKey) ? pageKey : 'disclaimer';
    setInfoPageKey(normalized);
    setActivePage('Info');
    setSelectedJobId(null);
    setSelectedPortalItem(null);
    const hash = `#${normalized}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToFeaturedAlerts = () => {
    setActivePage('Featured Alerts');
    setSelectedJobId(null);
    setSelectedPortalItem(null);
    if (window.location.hash !== '#featured-alerts') {
      window.history.pushState(null, '', '#featured-alerts');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateExamInterest = async (categoryId) => {
    const normalized = normalizeCategoryId(categoryId);
    const result = await updateUserExamInterest(normalized);
    if (result.ok) {
      setCurrentUser(result.user);
      setSubFilters(makeSubFilters(normalized));
      const label =
        SUB_NAV_CATEGORIES.find((cat) => cat.id === normalized)?.label || 'All';
      showToast(`Category updated to ${label}.`);
    }
  };

  const handleSaveAlertProfile = async (profile) => {
    const result = await updateUserAlertProfile(profile);
    if (result.ok) {
      setCurrentUser(result.user);
      const primary = result.user.examInterest || result.user.jobInterests?.[0] || 'all';
      setSubFilters(makeSubFilters(primary));
      showToast('Job alert preferences updated.');
    }
    return result;
  };

  const handleCreateAlertAccount = (profile) => {
    setPendingAlertProfile(profile);
    writePendingAlertProfile(profile);
    setAuthFeedback({
      type: 'success',
      text: 'Alert preferences selected. Complete registration below to save them.',
    });
    navigateToAuth('register');
  };

  const handleEmailChanged = (updatedUser, previousEmail) => {
    const existing = previousEmail ? readSavedJobs(previousEmail) : savedJobIds;
    if (updatedUser?.email) {
      writeSavedJobs(updatedUser.email, existing);
    }
    setCurrentUser(updatedUser);
    setSavedJobIds(existing);
    showToast('Account email updated successfully.');
  };

  const navigateToDashboard = () => {
    setActivePage('Home');
    setSelectedJobId(null);
    setSelectedPortalItem(null);
    if (window.location.hash !== '#home') {
      window.history.pushState(null, '', '#home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openJobDetails = (job) => {
    setActivePage('Latest Jobs');
    setSelectedJobId(job.id);
    setSelectedPortalItem(null);
    window.history.pushState(null, '', getJobHref(job));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPortalItemDetails = (sectionName, itemOrId) => {
    const itemId = typeof itemOrId === 'string' ? itemOrId : itemOrId?.id;
    const itemObj =
      typeof itemOrId === 'object' && itemOrId !== null
        ? itemOrId
        : (sectionCollections[sectionName] || []).find(
            (it) => it.id === itemId || toUrlSlug(it.title, it.id) === itemId
          );
    if (!itemId && !itemObj) {
      navigateTo(sectionName, { clearSearch: true });
      return;
    }
    setActivePage(sectionName);
    setSelectedJobId(null);
    setSelectedPortalItem({ sectionName, id: itemObj?.id || itemId });
    window.history.pushState(null, '', getPortalItemHref(sectionName, itemObj || { id: itemId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenJobById = (jobId) => {
    const normalized = jobId.replace(/^home-/, '');
    const found = jobs.find((item) => item.id === normalized) || jobs[0];
    if (found) {
      openJobDetails(found);
    } else {
      navigateTo('Latest Jobs', { clearSearch: true });
    }
  };

  const handleToggleSaveJob = (jobId) => {
    if (!currentUser) {
      showToast('Sign in to save updates.', 'error');
      navigateToAuth('login');
      return;
    }
    setSavedJobIds((prev) => {
      const exists = prev.includes(jobId);
      const next = exists ? prev.filter((id) => id !== jobId) : [jobId, ...prev];
      writeSavedJobs(currentUser.email, next);
      syncUserPreferences({ savedIds: next });
      showToast(exists ? 'Removed from saved items.' : 'Saved to your account.');
      return next;
    });
  };

  const handleSubFilterSelect = (filterId) => {
    if (filterId !== 'state-govt') {
      setSelectedState('all');
      writeSelectedState('all');
    }
    if (activePage === 'Home') {
      if (filterId === 'all') {
        setSubFilters((prev) => ({ ...prev, Home: 'all' }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      navigateTo('Latest Jobs', { filterId, clearSearch: true });
      return;
    }
    setSubFilters((prev) => ({
      ...prev,
      [activePage]: filterId,
    }));
    if (activePage === 'Latest Jobs' && selectedJobId) {
      setSelectedJobId(null);
      window.history.pushState(null, '', '#latest-jobs');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStateSelect = (stateId) => {
    setSelectedState(stateId);
    writeSelectedState(stateId);
    if (activePage === 'Home') {
      if (stateId !== 'all') {
        setSubFilters((prev) => ({
          ...prev,
          'Latest Jobs': 'state-govt',
        }));
        setActivePage('Latest Jobs');
        setSelectedJobId(null);
        if (window.location.hash !== '#latest-jobs') {
          window.history.pushState(null, '', '#latest-jobs');
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (SUB_NAV_CONFIG[activePage]) {
      setSubFilters((prev) => ({
        ...prev,
        [activePage]: stateId === 'all' ? 'all' : 'state-govt',
      }));
    }
    if (activePage === 'Latest Jobs' && selectedJobId) {
      setSelectedJobId(null);
      window.history.pushState(null, '', '#latest-jobs');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetActiveFilters = () => {
    setSearchQuery('');
    setSelectedState('all');
    setSelectedQualification('all');
    writeSelectedState('all');
    if (SUB_NAV_CONFIG[activePage]) {
      setSubFilters((prev) => ({
        ...prev,
        [activePage]: 'all',
      }));
    }
  };

  const handleQualificationSelect = (qualId) => {
    const nextQual = String(qualId || 'all').trim().toLowerCase() || 'all';
    setSelectedQualification(nextQual);
    setActivePage('Latest Jobs');
    setSelectedJobId(null);
    setSelectedPortalItem(null);
    setSubFilters((prev) => ({
      ...prev,
      'Latest Jobs': 'all',
    }));
    if (window.location.hash !== '#latest-jobs') {
      window.history.pushState(null, '', '#latest-jobs');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      searchInputRef.current?.focus();
    } else {
      searchInputRef.current?.blur();
      if (selectedJobId) {
        setSelectedJobId(null);
        window.history.pushState(null, '', '#latest-jobs');
      }
      if (activePage === 'Dashboard' || activePage === 'Auth') {
        navigateTo('Latest Jobs', { filterId: 'all' });
      }
    }
  };

  const navigateToAuth = (mode = 'login') => {
    setActivePage('Auth');
    setSelectedJobId(null);
    setAuthMode(mode);
    const hash = `#${mode}`;
    if (window.location.hash !== hash) {
      window.history.pushState(null, '', hash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginClick = () => {
    setLoginHighlight(true);
    window.setTimeout(() => setLoginHighlight(false), 300);
    setAuthFeedback(null);
    navigateToAuth('login');
  };

  const handleAuthSuccess = (user, message) => {
    setCurrentUser(user);
    setSavedJobIds(readSavedJobs(user?.email));
    setSearchQuery('');
    setPendingAlertProfile(null);
    writePendingAlertProfile(null);
    setSubFilters(makeSubFilters(user?.examInterest || user?.jobInterests?.[0] || 'all'));
    setAuthFeedback(null);
    showToast(message || 'Signed in successfully.', 'success');
    setActivePage('Home');
    setSelectedJobId(null);
    setSelectedPortalItem(null);
    if (window.location.hash !== '#home') {
      window.history.pushState(null, '', '#home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await logoutAccount();
    setCurrentUser(null);
    setSavedJobIds([]);
    setSearchQuery('');
    setSubFilters(makeSubFilters('all'));
    setAuthFeedback({ type: 'success', text: 'You have been logged out.' });
    showToast('Logged out successfully.', 'success');
    navigateToAuth('login');
  };

  const handleAccountDeleted = () => {
    setCurrentUser(null);
    setSavedJobIds([]);
    setSearchQuery('');
    setSubFilters(makeSubFilters('all'));
    setAuthFeedback({ type: 'success', text: 'Your account has been permanently deleted.' });
    showToast('Account deleted.', 'success');
    navigateToAuth('register');
  };

  const handleBrandClick = (e) => {
    e.preventDefault();
    setSearchQuery('');
    navigateTo('Home');
  };

  const handleNavClick = (e, name) => {
    e.preventDefault();
    setSelectedState('all');
    writeSelectedState('all');
    navigateTo(name, { filterId: 'all', clearSearch: true });
  };

  const selectedJob = selectedJobId
    ? jobs.find(
        (item) =>
          item.id === selectedJobId ||
          toUrlSlug(item.title, item.id) === selectedJobId
      ) || null
    : null;

  const sectionCollections = {
    'Admit Card': admitCards,
    Results: results,
    'Answer Key': answerKeys,
    Syllabus: syllabus,
  };
  const activePortalCollection =
    selectedPortalItem && sectionCollections[selectedPortalItem.sectionName]
      ? sectionCollections[selectedPortalItem.sectionName]
      : null;
  const activePortalRecord = activePortalCollection
    ? activePortalCollection.find(
        (it) =>
          it.id === selectedPortalItem.id ||
          toUrlSlug(it.title, it.id) === selectedPortalItem.id
      ) || null
    : null;

  const activeSubNav = SUB_NAV_CONFIG[activePage] || null;
  const showDashboard = false;
  const showAuth = activePage === 'Auth';

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased flex flex-col">
      <header className="w-full bg-light-surface-container-lowest border-b border-light-outline-variant/80 shadow-[0_2px_8px_rgba(15,23,42,0.06)] sticky top-0 z-30">
        <Navbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onBrandClick={handleBrandClick}
          onLoginClick={handleLoginClick}
          loginHighlight={loginHighlight || showAuth || showDashboard}
          currentUser={currentUser}
          onAccountClick={() => navigateToDashboard(false)}
          onSavedItemsClick={() => navigateToDashboard(true)}
          onChangePassword={() => navigateToAuth('forgot-password')}
          onLogout={handleLogout}
          searchInputRef={searchInputRef}
          searchData={{
            jobs,
            admitCards,
            results,
            answerKeys,
            syllabus,
          }}
          onOpenJob={openJobDetails}
          onOpenPortalItem={openPortalItemDetails}
        />

        <CategoryNav
          items={NAV_ITEMS}
          activeNav={activePage}
          onNavClick={handleNavClick}
          subNavItems={activeSubNav?.items}
          activeSubFilter={activeSubNav ? subFilters[activePage] : undefined}
          onSubFilterSelect={handleSubFilterSelect}
          subNavLabel={activeSubNav?.label}
          selectedState={selectedState}
          onStateSelect={activeSubNav ? handleStateSelect : undefined}
        />
      </header>

      {activePage === 'Home' && (
        <HomePage
          searchQuery={searchQuery}
          onNavigate={navigateTo}
          onSelectState={handleStateSelect}
          selectedQualification={selectedQualification}
          onSelectQualification={handleQualificationSelect}
          onOpenJob={handleOpenJobById}
          onOpenPortalItem={openPortalItemDetails}
          onOpenFeaturedAlerts={navigateToFeaturedAlerts}
          jobsData={jobs}
          admitCardsData={admitCards}
          resultsData={results}
          answerKeysData={answerKeys}
          syllabusData={syllabus}
          updatesData={updates}
          currentUser={currentUser}
          initialAlertProfile={pendingAlertProfile}
          onCreateAlertAccount={handleCreateAlertAccount}
          onOpenLogin={handleLoginClick}
          onSaveAlertProfile={handleSaveAlertProfile}
          onOpenDashboard={() => navigateToDashboard(false)}
        />
      )}
      {activePage === 'Featured Alerts' && (
        <FeaturedAlertsPage
          alerts={buildFeaturedAlerts({
            updatesData: updates,
            jobsData: jobs,
            admitCardsData: admitCards,
            resultsData: results,
            answerKeysData: answerKeys,
            syllabusData: syllabus,
          })}
          onBackHome={() => navigateTo('Home')}
          onOpenJob={handleOpenJobById}
          onOpenPortalItem={openPortalItemDetails}
          onNavigate={navigateTo}
        />
      )}
      {activePage === 'Info' && (
        <InfoPage
          pageKey={infoPageKey}
          onBackHome={() => navigateTo('Home')}
          onSwitchPage={handleOpenInfo}
        />
      )}
      {activePage === 'Latest Jobs' && selectedJob && (
        <JobDetailsPage
          job={selectedJob}
          allJobs={jobs}
          onBack={() => navigateTo('Latest Jobs')}
          onNavigateHome={() => navigateTo('Home')}
          onOpenJob={openJobDetails}
          onSelectCategory={(catId) =>
            navigateTo('Latest Jobs', { filterId: catId, clearSearch: true })
          }
          isSaved={savedJobIds.includes(selectedJob.id)}
          onToggleSave={() => handleToggleSaveJob(selectedJob.id)}
        />
      )}
      {activePage === 'Latest Jobs' && !selectedJob && (
        <LatestJobsPage
          jobs={jobs}
          activeSector={subFilters['Latest Jobs']}
          selectedState={selectedState}
          selectedQualification={selectedQualification}
          onQualificationSelect={setSelectedQualification}
          searchQuery={searchQuery}
          onViewDetails={openJobDetails}
          savedJobIds={savedJobIds}
          onToggleSaveJob={handleToggleSaveJob}
          onResetFilters={handleResetActiveFilters}
        />
      )}
      {activePortalRecord && selectedPortalItem?.sectionName === activePage && (
        <PortalItemDetailsPage
          sectionName={selectedPortalItem.sectionName}
          item={activePortalRecord}
          relatedItems={activePortalCollection || []}
          onBack={() => navigateTo(selectedPortalItem.sectionName)}
          onNavigateHome={() => navigateTo('Home')}
          onOpenItem={(it) => openPortalItemDetails(selectedPortalItem.sectionName, it)}
          isSaved={savedJobIds.includes(activePortalRecord.id)}
          onToggleSave={() => handleToggleSaveJob(activePortalRecord.id)}
        />
      )}
      {activePage === 'Admit Card' && !activePortalRecord && (
        <AdmitCardPage
          items={admitCards}
          activeFilter={subFilters['Admit Card']}
          selectedState={selectedState}
          searchQuery={searchQuery}
          onResetFilters={handleResetActiveFilters}
          savedIds={savedJobIds}
          onToggleSave={handleToggleSaveJob}
          onViewDetails={(it) => openPortalItemDetails('Admit Card', it)}
        />
      )}
      {activePage === 'Results' && !activePortalRecord && (
        <ResultsPage
          items={results}
          activeFilter={subFilters.Results}
          selectedState={selectedState}
          searchQuery={searchQuery}
          onResetFilters={handleResetActiveFilters}
          savedIds={savedJobIds}
          onToggleSave={handleToggleSaveJob}
          onViewDetails={(it) => openPortalItemDetails('Results', it)}
        />
      )}
      {activePage === 'Answer Key' && !activePortalRecord && (
        <AnswerKeyPage
          items={answerKeys}
          activeFilter={subFilters['Answer Key']}
          selectedState={selectedState}
          searchQuery={searchQuery}
          onResetFilters={handleResetActiveFilters}
          savedIds={savedJobIds}
          onToggleSave={handleToggleSaveJob}
          onViewDetails={(it) => openPortalItemDetails('Answer Key', it)}
        />
      )}
      {activePage === 'Syllabus' && !activePortalRecord && (
        <SyllabusPage
          items={syllabus}
          activeFilter={subFilters.Syllabus}
          selectedState={selectedState}
          searchQuery={searchQuery}
          onResetFilters={handleResetActiveFilters}
          savedIds={savedJobIds}
          onToggleSave={handleToggleSaveJob}
          onViewDetails={(it) => openPortalItemDetails('Syllabus', it)}
        />
      )}

      {activePage === 'Photo & PDF Tools' && <PhotoToolsPage />}
      {activePage === 'Free Tools' && <ToolsPage />}

      {showAuth && (
        <AuthPage
          mode={authMode}
          currentUser={currentUser}
          initialAlertProfile={pendingAlertProfile}
          onModeChange={navigateToAuth}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onGoHome={() => navigateTo('Home')}
          onGoDashboard={() => navigateTo('Home')}
          initialFeedback={authFeedback}
          onClearInitialFeedback={() => setAuthFeedback(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="auth-panel-motion fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-label font-semibold shadow-[0_10px_30px_rgba(15,23,42,0.28)] border border-white/10"
        >
          {toast.text}
        </div>
      )}

      <Footer
        items={NAV_ITEMS}
        onNavigate={navigateTo}
        onOpenDashboard={() => navigateToDashboard(false)}
        onOpenLogin={handleLoginClick}
        onOpenInfo={handleOpenInfo}
        onShowNotice={showToast}
      />
    </div>
  );
}
