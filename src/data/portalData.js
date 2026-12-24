export const NAV_ITEMS = [
  { name: 'Home', slug: 'home', href: '#home' },
  { name: 'Latest Jobs', slug: 'latest-jobs', href: '#latest-jobs', updated: true },
  { name: 'Admit Card', slug: 'admit-card', href: '#admit-card' },
  { name: 'Results', slug: 'results', href: '#results' },
  { name: 'Answer Key', slug: 'answer-key', href: '#answer-key' },
  { name: 'Syllabus', slug: 'syllabus', href: '#syllabus' },
  { name: 'Photo & PDF Tools', slug: 'photo-tools', href: '#photo-tools' },
  { name: 'Free Tools', slug: 'free-tools', href: '#free-tools' },
];

export const SUB_NAV_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'ssc', label: 'SSC' },
  { id: 'banking', label: 'Banking' },
  { id: 'railways', label: 'Railways' },
  { id: 'state-govt', label: 'State Govt' },
  { id: 'upsc', label: 'UPSC' },
  { id: 'defence', label: 'Defence' },
  { id: 'police', label: 'Police' },
  { id: 'psu', label: 'PSU' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'it-computer', label: 'IT & Computer' },
  { id: 'postal', label: 'Postal' },
  { id: 'medical', label: 'Medical' },
  { id: 'forest', label: 'Forest' },
  { id: 'judiciary', label: 'Judiciary' },
  { id: 'research', label: 'Research' },
  { id: 'agriculture', label: 'Agriculture' },
  { id: 'apprenticeship', label: 'Apprenticeship' },
  { id: 'other-jobs', label: 'Other Jobs' },
];

const CATEGORY_PATTERNS = {
  ssc: /\b(ssc|staff selection)\b/i,
  banking: /\b(banking|sbi|ibps|rbi|bank)\b/i,
  railways: /\b(railway|railways|rpf|rrb alp|rrb ntpc|rrb je|rrb assistant|rrb junior)\b/i,
  'state-govt': /\b(state-wise|state govt|dsssb|delhi|psc|state)\b/i,
  upsc: /\b(upsc|union public service)\b/i,
  defence: /\b(defence|defense|army|navy|air force|afcat|nda|cds|capf|isro)\b/i,
  police: /\b(police|constable|sub-inspector|havaldar|rpf|capf|ssc gd)\b/i,
  psu: /\b(psu|isro|drdo|bhel|ongc|sail|gail|iocl|niacl)\b/i,
  teaching: /\b(teaching|teacher|tgt|pgt|ctet|ugc net|cbse|dsssb|kvs|nvs)\b/i,
  insurance: /\b(insurance|lic|niacl|uiic|gic|irdai)\b/i,
  engineering: /\b(engineer|engineering|gate|jee|b\.e\.|b\.tech|diploma|iti|rrb je|loco pilot|scientist)\b/i,
  'it-computer': /\b(computer|electronics|software|specialist officer|it\b|cs\b)\b/i,
  postal: /\b(postal|india post|gramin dak|gds|postmaster)\b/i,
  medical: /\b(medical|aiims|doctor|nurse|nursing|mbbs|health|pharma|hospital)\b/i,
  forest: /\b(forest|ifs|wildlife|ranger|environment)\b/i,
  judiciary: /\b(judiciary|judicial|court|judge|advocate|legal|law)\b/i,
  research: /\b(research|isro|drdo|csir|barc|icmr|scientist|icrb|fellowship)\b/i,
  agriculture: /\b(agriculture|agri|nabard|icar|farm|rural development)\b/i,
  apprenticeship: /\b(apprentice|apprenticeship|act apprentice|trainee|iti)\b/i,
};

export function toUrlSlug(title, fallbackId = 'details') {
  const clean = String(title || '')
    .toLowerCase()
    .replace(/\(demo\)/gi, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return clean || String(fallbackId || 'details').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
}

export function getJobHref(job) {
  if (!job) return '#latest-jobs';
  return `#job/${toUrlSlug(job.title, job.id)}`;
}

export function getPortalItemHref(sectionName, item) {
  const secSlug = String(sectionName || 'details').toLowerCase().replace(/\s+/g, '-');
  if (!item) return `#${secSlug}`;
  return `#${secSlug}/${toUrlSlug(item.title, item.id)}`;
}

export function normalizeCategoryId(categoryId) {
  const raw = String(categoryId || '').trim().toLowerCase();
  if (!raw || raw === 'all') return 'all';
  const byId = SUB_NAV_CATEGORIES.find((cat) => cat.id === raw);
  if (byId) return byId.id;
  const byLabel = SUB_NAV_CATEGORIES.find((cat) => cat.label.toLowerCase() === raw);
  if (byLabel) return byLabel.id;
  return raw.replace(/\s+/g, '-');
}

export function matchesSubCategory(item, categoryId) {
  const normalizedId = normalizeCategoryId(categoryId);
  if (!normalizedId || normalizedId === 'all') return true;
  if (normalizedId === 'railways' && (item.sector === 'banking' || item.authority === 'banking')) {
    return false;
  }
  const text = [
    item.organization,
    item.title,
    item.qualification,
    item.summary,
    item.field1Value,
    item.field2Value,
    item.field3Value,
  ]
    .filter(Boolean)
    .join(' ');
  if (normalizedId === 'other-jobs') {
    const primaryKeys = ['ssc', 'banking', 'railways', 'upsc', 'defence', 'police', 'teaching', 'insurance', 'postal'];
    return !primaryKeys.some((k) => CATEGORY_PATTERNS[k].test(text));
  }
  if (item.sector === normalizedId || item.authority === normalizedId) return true;
  const pattern = CATEGORY_PATTERNS[normalizedId];
  if (!pattern) return true;
  return pattern.test(text);
}

export const INDIA_STATES = [
  { id: 'all', label: 'All States' },
  { id: 'andhra-pradesh', label: 'Andhra Pradesh' },
  { id: 'arunachal-pradesh', label: 'Arunachal Pradesh' },
  { id: 'assam', label: 'Assam' },
  { id: 'bihar', label: 'Bihar' },
  { id: 'chhattisgarh', label: 'Chhattisgarh' },
  { id: 'delhi', label: 'Delhi (NCT)' },
  { id: 'goa', label: 'Goa' },
  { id: 'gujarat', label: 'Gujarat' },
  { id: 'haryana', label: 'Haryana' },
  { id: 'himachal-pradesh', label: 'Himachal Pradesh' },
  { id: 'jammu-kashmir', label: 'Jammu & Kashmir' },
  { id: 'jharkhand', label: 'Jharkhand' },
  { id: 'karnataka', label: 'Karnataka' },
  { id: 'kerala', label: 'Kerala' },
  { id: 'madhya-pradesh', label: 'Madhya Pradesh' },
  { id: 'maharashtra', label: 'Maharashtra' },
  { id: 'manipur', label: 'Manipur' },
  { id: 'meghalaya', label: 'Meghalaya' },
  { id: 'mizoram', label: 'Mizoram' },
  { id: 'nagaland', label: 'Nagaland' },
  { id: 'odisha', label: 'Odisha' },
  { id: 'punjab', label: 'Punjab' },
  { id: 'rajasthan', label: 'Rajasthan' },
  { id: 'sikkim', label: 'Sikkim' },
  { id: 'tamil-nadu', label: 'Tamil Nadu' },
  { id: 'telangana', label: 'Telangana' },
  { id: 'tripura', label: 'Tripura' },
  { id: 'uttar-pradesh', label: 'Uttar Pradesh' },
  { id: 'uttarakhand', label: 'Uttarakhand' },
  { id: 'west-bengal', label: 'West Bengal' },
  { id: 'chandigarh', label: 'Chandigarh' },
  { id: 'puducherry', label: 'Puducherry' },
  { id: 'ladakh', label: 'Ladakh' },
];

export function getStateLabel(stateId) {
  const found = INDIA_STATES.find((st) => st.id === stateId);
  return found ? found.label : 'All States';
}

export function matchesState(item, stateId) {
  if (!stateId || stateId === 'all') return true;
  return item.state === stateId;
}

export const QUALIFICATION_OPTIONS = [
  { id: 'any', label: 'Any Qualification' },
  { id: '10th', label: '10th Pass (SSLC / Matric)' },
  { id: '12th', label: '12th Pass (HSC / Plus Two)' },
  { id: 'iti-diploma', label: 'ITI / Polytechnic Diploma' },
  { id: 'graduate', label: "Graduate / Bachelor's Degree" },
  { id: 'engineering', label: 'Engineering (B.E. / B.Tech)' },
  { id: 'post-graduate', label: "Post Graduate / Master's Degree" },
  { id: 'teaching', label: 'Teaching (B.Ed / D.El.Ed / CTET / STET)' },
];

export const JOB_INTEREST_OPTIONS = SUB_NAV_CATEGORIES.filter((cat) => cat.id !== 'all');

const QUALIFICATION_PATTERNS = {
  '10th': /\b(10th|sslc|madhyamik|matric)\b/i,
  '12th': /\b(12th|plus two|hsc|intermediate|higher secondary)\b/i,
  'iti-diploma': /\b(iti|diploma|polytechnic|apprentice)\b/i,
  graduate: /\b(bachelor|graduation|graduate|degree|any discipline|any stream)\b/i,
  engineering: /\b(b\.e\.|b\.tech|engineering|engineer|gate|diploma)\b/i,
  'post-graduate': /\b(master|post graduate|pg\b|m\.sc|m\.a|m\.tech|mba)\b/i,
  teaching: /\b(b\.ed|d\.el\.ed|ctet|stet|tgt|pgt|teacher|teaching)\b/i,
};

export function getQualificationLabel(qualificationId) {
  const normalized = String(qualificationId || 'any').trim().toLowerCase();
  const found = QUALIFICATION_OPTIONS.find((q) => q.id === normalized);
  return found ? found.label : 'Any Qualification';
}

export function normalizeInterestList(interests, fallbackSingle = '') {
  const list = Array.isArray(interests)
    ? interests
    : fallbackSingle
    ? [fallbackSingle]
    : [];
  const cleaned = [];
  for (const raw of list) {
    const id = normalizeCategoryId(raw);
    if (id && id !== 'all' && !cleaned.includes(id)) {
      cleaned.push(id);
    }
  }
  return cleaned;
}

export function matchesQualification(item, qualificationId) {
  const normalized = String(qualificationId || 'any').trim().toLowerCase();
  if (!normalized || normalized === 'any' || normalized === 'all') return true;
  const text = [item.qualification, item.title, item.summary, item.field1Value, item.field2Value]
    .filter(Boolean)
    .join(' ');
  const pattern = QUALIFICATION_PATTERNS[normalized];
  if (!pattern) return true;
  return pattern.test(text);
}

export function matchesAlertLocation(item, locationId) {
  const normalized = String(locationId || 'all').trim().toLowerCase();
  if (!normalized || normalized === 'all') return true;
  // Include Central / All-India opportunities alongside matching state-specific jobs.
  if (!item.state) return true;
  return item.state === normalized;
}

export function matchesJobInterests(item, interests) {
  const list = normalizeInterestList(interests);
  if (list.length === 0) return true;
  return list.some((catId) => matchesSubCategory(item, catId));
}

export function matchJobsForAlertProfile(items, { qualification = 'any', location = 'all', jobInterests = [] } = {}) {
  const safeItems = Array.isArray(items) ? items : [];
  const cleanLocation = String(location || 'all').trim().toLowerCase();
  const matched = safeItems.filter(
    (item) =>
      matchesQualification(item, qualification) &&
      matchesAlertLocation(item, cleanLocation) &&
      matchesJobInterests(item, jobInterests)
  );
  // Rank state-specific matches ahead of All-India listings when a state is selected.
  if (cleanLocation && cleanLocation !== 'all') {
    matched.sort((a, b) => {
      const aExact = a.state === cleanLocation ? 1 : 0;
      const bExact = b.state === cleanLocation ? 1 : 0;
      return bExact - aExact;
    });
  }
  const stateSpecificCount =
    cleanLocation && cleanLocation !== 'all'
      ? matched.filter((item) => item.state === cleanLocation).length
      : 0;
  return {
    matched,
    stateSpecificCount,
    centralCount: matched.length - stateSpecificCount,
  };
}

export const DEFAULT_UPDATES = [
  {
    id: 'ssc-cgl-2026',
    category: 'Latest Jobs',
    href: '#latest-jobs',
    labelClass: 'text-success',
    text: 'SSC CGL 2026 Notification Out — Apply Online Before 25 Jan',
  },
  {
    id: 'upsc-cse-prelims',
    category: 'Admit Card',
    href: '#admit-card',
    labelClass: 'text-light-primary',
    text: 'UPSC Civil Services Prelims Admit Card Released',
  },
  {
    id: 'ibps-po-final',
    category: 'Results',
    href: '#results',
    labelClass: 'text-light-secondary',
    text: 'IBPS PO Final Result & Scorecard Declared',
  },
  {
    id: 'rrb-ntpc-cbt1',
    category: 'Answer Key',
    href: '#answer-key',
    labelClass: 'text-light-tertiary',
    text: 'RRB NTPC CBT-1 Official Answer Key Available Now',
  },
  {
    id: 'gate-2027-syllabus',
    category: 'Syllabus',
    href: '#syllabus',
    labelClass: 'text-light-on-surface',
    text: 'GATE 2027 Updated Subject-Wise Syllabus PDF',
  },
];

export const FEATURED_ALERTS = [
  {
    id: 'feat-ssc-cgl',
    label: 'Apply Online',
    labelClass: 'text-success',
    title: 'SSC CGL 2026 Tier-1',
    meta: '17,727 Posts • Open',
    tabular: true,
    target: 'Latest Jobs',
  },
  {
    id: 'feat-upsc-cse',
    label: 'Admit Card',
    labelClass: 'text-light-primary',
    title: 'UPSC CSE Prelims',
    meta: 'e-Hall Ticket Live',
    tabular: false,
    target: 'Admit Card',
  },
  {
    id: 'feat-ibps-po',
    label: 'Final Result',
    labelClass: 'text-light-secondary',
    title: 'IBPS PO XV 2026',
    meta: 'Scorecard Released',
    tabular: false,
    target: 'Results',
  },
  {
    id: 'feat-rrb-ntpc',
    label: 'Answer Key',
    labelClass: 'text-light-tertiary',
    title: 'RRB NTPC CBT-1',
    meta: 'Objection Window Open',
    tabular: false,
    target: 'Answer Key',
  },
  {
    id: 'feat-rrb-ntpc-jobs',
    label: 'Apply Online',
    labelClass: 'text-success',
    title: 'RRB NTPC 2026',
    meta: '8,850 Posts • Open',
    tabular: true,
    target: 'Latest Jobs',
  },
  {
    id: 'feat-gate-syllabus',
    label: 'Syllabus PDF',
    labelClass: 'text-light-primary',
    title: 'GATE 2027 Pattern',
    meta: 'Updated Subject PDF',
    tabular: false,
    target: 'Syllabus',
  },
];

export const HOME_LATEST_JOBS = [
  {
    id: 'home-job-ssc-cgl',
    title: 'SSC CGL 2026 Online Form',
    meta: '17,727 Vacancies • Last Date: 25 Jan 2027',
    badge: 'New',
    badgeVariant: 'success',
    tabular: true,
  },
  {
    id: 'home-job-rrb-alp',
    title: 'Railway RRB Assistant Loco Pilot',
    meta: '9,970 Vacancies • Last Date: 18 Jan 2027',
    badge: 'New',
    badgeVariant: 'success',
    tabular: true,
  },
  {
    id: 'home-job-sbi-clerk',
    title: 'SBI Junior Associate Clerk 2026',
    meta: '8,283 Vacancies • Last Date: 22 Dec 2026',
    badge: 'Closing',
    badgeVariant: 'error',
    tabular: true,
  },
  {
    id: 'home-job-upsc-nda',
    title: 'UPSC NDA & NA I Examination 2027',
    meta: '406 Vacancies • Last Date: 31 Dec 2026',
    tabular: true,
  },
  {
    id: 'home-job-isro-sc',
    title: "ISRO Scientist / Engineer 'SC' Recruitment",
    meta: '303 Vacancies • Last Date: 12 Jan 2027',
    tabular: true,
  },
  {
    id: 'home-job-dsssb-tgt',
    title: 'DSSSB TGT & PGT Teaching Posts',
    meta: '5,118 Vacancies • Last Date: 08 Jan 2027',
    tabular: true,
  },
];

export const HOME_ADMIT_CARDS = [
  {
    id: 'home-admit-upsc-cse',
    title: 'UPSC Civil Services Prelims e-Admit Card',
    meta: 'Exam Date: 28 Dec 2026 • Download Now',
    badge: 'Live',
    badgeVariant: 'success',
  },
  {
    id: 'home-admit-ssc-gd',
    title: 'SSC GD Constable PET / PST Admit Card',
    meta: 'Region-wise Hall Ticket Released',
  },
  {
    id: 'home-admit-ctet',
    title: 'CBSE CTET Dec 2026 Exam City & Card',
    meta: 'Paper I & Paper II Schedule',
  },
  {
    id: 'home-admit-ibps-so',
    title: 'IBPS Specialist Officer Mains Call Letter',
    meta: 'Exam Date: 29 Dec 2026',
  },
  {
    id: 'home-admit-afcat',
    title: 'Indian Air Force AFCAT 01/2027 Admit Card',
    meta: 'Login with Email & Password',
  },
  {
    id: 'home-admit-ugc-net',
    title: 'NTA UGC NET December Cycle Admit Card',
    meta: 'Subject-wise Shift Timings Available',
  },
];

export const HOME_RESULTS = [
  {
    id: 'home-res-ibps-po',
    title: 'IBPS PO Final Result & Scorecard 2026',
    meta: 'Merit List & Cut-off Marks Out',
    badge: 'Declared',
    badgeVariant: 'success',
  },
  {
    id: 'home-res-ssc-chsl',
    title: 'SSC CHSL Tier-II Final Merit List',
    meta: 'Roll Number-wise PDF Available',
  },
  {
    id: 'home-res-upsc-cds',
    title: 'UPSC CDS II Written Exam Result',
    meta: 'Qualified Candidates for SSB Interview',
  },
  {
    id: 'home-res-rrb-je',
    title: 'RRB Junior Engineer CBT-2 Result',
    meta: 'Zone-wise Shortlisted List',
  },
  {
    id: 'home-res-sbi-po',
    title: 'SBI PO Mains Result 2026',
    meta: 'Phase III Interview Schedule Attached',
  },
  {
    id: 'home-res-lic-aao',
    title: 'LIC AAO Prelims Scorecard & Marks',
    meta: 'Download Individual Marks',
  },
];

export const HOME_ANSWER_KEYS = [
  {
    id: 'home-key-rrb',
    title: 'RRB NTPC CBT-1 Official Answer Key 2026',
    meta: 'Objection Deadline: 24 Dec 2026',
    actionLabel: 'Check Key',
  },
  {
    id: 'home-key-ssc-mts',
    title: 'SSC MTS & Havaldar Provisional Response Sheet',
    meta: 'All Shifts PDF Available',
    actionLabel: 'Check Key',
  },
  {
    id: 'home-key-upsc-ese',
    title: 'UPSC Engineering Services Prelims Key',
    meta: 'Set A, B, C & D Official Key',
    actionLabel: 'Check Key',
  },
  {
    id: 'home-key-jee',
    title: 'NTA JEE Main Session 1 Final Answer Key',
    meta: 'B.E. / B.Tech Paper 1',
    actionLabel: 'Check Key',
  },
];

export const HOME_SYLLABUS = [
  {
    id: 'home-syl-gate',
    title: 'GATE 2027 Subject-Wise Updated Syllabus',
    meta: 'CS, EC, ME, EE & General Aptitude',
    actionLabel: 'View PDF',
  },
  {
    id: 'home-syl-upsc',
    title: 'UPSC CSE Prelims & Mains Complete Syllabus',
    meta: 'GS Papers I–IV, CSAT & Optionals',
    actionLabel: 'View PDF',
  },
  {
    id: 'home-syl-ssc',
    title: 'SSC CGL Tier-1 & Tier-2 Revised Exam Pattern',
    meta: 'Quant, Reasoning, English & GA',
    actionLabel: 'View PDF',
  },
  {
    id: 'home-syl-bank',
    title: 'IBPS & SBI PO Prelims + Mains Syllabus',
    meta: 'Topic Weightage & Marking Scheme',
    actionLabel: 'View PDF',
  },
];

export function formatJobPostedTime(jobOrValue, { includeYear = false } = {}) {
  const raw =
    typeof jobOrValue === 'object' && jobOrValue !== null
      ? jobOrValue.postedAt || jobOrValue.created_at || jobOrValue.createdAt || ''
      : jobOrValue || '';
  if (!raw) return '';
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return String(raw);
  const options = {
    day: '2-digit',
    month: 'short',
    ...(includeYear ? { year: 'numeric' } : {}),
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  };
  return new Intl.DateTimeFormat('en-IN', options).format(date).replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
}

export const JOB_SECTORS = SUB_NAV_CATEGORIES;

export const JOBS_DATA = [
  {
    id: 'job-ssc-cgl',
    sector: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'New',
    badgeVariant: 'success',
    title: 'SSC CGL 2026 Tier-1 Combined Graduate Level',
    vacancies: '17,727 Posts',
    lastDate: '25 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-21T00:45:00-08:00',
    qualification: "Bachelor's Degree in any discipline",
    officialUrl: 'https://ssc.gov.in',
    summary:
      'Combined Graduate Level recruitment for Group B and Group C posts across Central Government ministries, departments, and organizations.',
  },
  {
    id: 'job-rrb-ntpc',
    sector: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'New',
    badgeVariant: 'success',
    title: 'RRB NTPC Recruitment 2026 – 8,850 Graduate & Undergraduate Posts',
    vacancies: '8,850 Posts',
    lastDate: '20 Feb 2026',
    lastDateError: false,
    postedAt: '2026-12-21T00:15:00-08:00',
    qualification: '12th Pass / Bachelor’s Degree',
    officialUrl: 'https://www.rrbapply.gov.in/',
    summary:
      'The Railway Recruitment Board (RRB) conducts the Non-Technical Popular Categories (NTPC) examination to recruit eligible undergraduate and graduate candidates across Indian Railways zones.',
  },
  {
    id: 'job-rrb-alp',
    sector: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'New',
    badgeVariant: 'success',
    title: 'RRB Assistant Loco Pilot (ALP) CEN 01/2026',
    vacancies: '9,970 Posts',
    lastDate: '18 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-20T22:30:00-08:00',
    qualification: '10th Pass with ITI / Engineering Diploma',
    officialUrl: 'https://www.rrbapply.gov.in',
    summary:
      'Indian Railways recruitment for Assistant Loco Pilot positions across multiple RRB zones via CBT-1, CBT-2, and CBAT.',
  },
  {
    id: 'job-sbi-clerk',
    sector: 'banking',
    organization: 'State Bank of India',
    badge: 'Closing Soon',
    badgeVariant: 'error',
    title: 'SBI Junior Associate (Customer Support & Sales)',
    vacancies: '8,283 Posts',
    lastDate: '22 Dec 2026',
    lastDateError: true,
    postedAt: '2026-12-20T19:10:00-08:00',
    qualification: 'Graduation in any stream from recognized university',
    officialUrl: 'https://sbi.co.in/web/careers',
    summary:
      'Clerical cadre recruitment for Junior Associates in SBI branches across circles. Selection involves Prelims, Mains, and local language test.',
  },
  {
    id: 'job-upsc-nda',
    sector: 'defence',
    organization: 'UPSC Defence',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'UPSC NDA & Naval Academy (I) Exam 2027',
    vacancies: '406 Posts',
    lastDate: '31 Dec 2026',
    lastDateError: false,
    postedAt: '2026-12-20T16:40:00-08:00',
    qualification: '12th Pass (Physics & Math for Air Force / Navy)',
    officialUrl: 'https://upsconline.nic.in',
    summary:
      'National Defence Academy and Naval Academy admission examination conducted by UPSC for Army, Navy, and Air Force wings.',
  },
  {
    id: 'job-isro-sc',
    sector: 'defence',
    organization: 'ISRO ICRB',
    badge: 'Active',
    badgeVariant: 'primary',
    title: "ISRO Scientist / Engineer 'SC' Recruitment 2026",
    vacancies: '303 Posts',
    lastDate: '12 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-20T14:20:00-08:00',
    qualification: 'B.E. / B.Tech in Electronics, Mechanical or CS',
    officialUrl: 'https://www.isro.gov.in/Careers.html',
    summary:
      'Centralised recruitment for engineering graduates to join ISRO centres in Electronics, Mechanical, and Computer Science disciplines.',
  },
  {
    id: 'job-dsssb-tgt',
    sector: 'teaching',
    state: 'delhi',
    organization: 'DSSSB Delhi',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'DSSSB TGT & PGT Teaching Recruitment 2026',
    vacancies: '5,118 Posts',
    lastDate: '08 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-20T11:50:00-08:00',
    qualification: "Bachelor's / Master's Degree with B.Ed & CTET",
    officialUrl: 'https://dsssbonline.nic.in',
    summary:
      'Delhi Subordinate Services Selection Board recruitment for Trained Graduate Teachers and Post Graduate Teachers across Delhi government schools.',
  },
  {
    id: 'job-ibps-rrb',
    sector: 'banking',
    organization: 'IBPS Banking',
    badge: 'New',
    badgeVariant: 'success',
    title: 'IBPS RRB Officer Scale I & Office Assistant',
    vacancies: '9,995 Posts',
    lastDate: '20 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-20T09:30:00-08:00',
    qualification: "Bachelor's Degree + Local Language Proficiency",
    officialUrl: 'https://www.ibps.in',
    summary:
      'Common recruitment process for Regional Rural Banks covering Office Assistant (Multipurpose) and Officer Scale I, II, and III.',
  },
  {
    id: 'job-india-post',
    sector: 'central',
    organization: 'India Post',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'India Post Gramin Dak Sevak (GDS) Circle Cycle',
    vacancies: '21,413 Posts',
    lastDate: '15 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-19T18:15:00-08:00',
    qualification: '10th Class Pass (Merit-based selection)',
    officialUrl: 'https://indiapostgdsonline.gov.in',
    summary:
      'Online merit-based engagement for Branch Postmaster (BPM), Assistant Branch Postmaster (ABPM), and Dak Sevak roles across postal circles.',
  },
  {
    id: 'job-rpf',
    sector: 'railways',
    organization: 'Railway RPF',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'RPF Constable & Sub-Inspector Recruitment',
    vacancies: '4,660 Posts',
    lastDate: '28 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-19T15:05:00-08:00',
    qualification: '10th Pass (Constable) / Graduation (SI)',
    officialUrl: 'https://www.rrbapply.gov.in',
    summary:
      'Railway Protection Force recruitment for Constables and Sub-Inspectors through CBT, PET/PMT, and document verification.',
  },
  {
    id: 'job-appsc-group2',
    sector: 'state-govt',
    state: 'andhra-pradesh',
    organization: 'APPSC Andhra Pradesh',
    badge: 'New',
    badgeVariant: 'success',
    title: 'APPSC Group-II Services Recruitment 2026',
    vacancies: '897 Posts',
    lastDate: '18 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-19T11:40:00-08:00',
    qualification: "Bachelor's Degree in any discipline",
    officialUrl: 'https://psc.ap.gov.in',
    summary:
      'Andhra Pradesh Public Service Commission recruitment for Deputy Tahsildar, Sub-Registrar, and Municipal Commissioner posts.',
  },
  {
    id: 'job-tgpsc-group2',
    sector: 'state-govt',
    state: 'telangana',
    organization: 'TGPSC Telangana',
    badge: 'New',
    badgeVariant: 'success',
    title: 'TGPSC Group-II & Junior Assistant Posts',
    vacancies: '783 Posts',
    lastDate: '22 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-19T09:10:00-08:00',
    qualification: "Bachelor's Degree from recognised university",
    officialUrl: 'https://www.tspsc.gov.in',
    summary:
      'Telangana State Public Service Commission recruitment for Group-II administrative and revenue cadre positions across Telangana.',
  },
  {
    id: 'job-uppsc-ro',
    sector: 'state-govt',
    state: 'uttar-pradesh',
    organization: 'UPPSC Uttar Pradesh',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'UPPSC RO / ARO Review Officer Recruitment',
    vacancies: '411 Posts',
    lastDate: '24 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-18T17:25:00-08:00',
    qualification: "Bachelor's Degree + O Level (for ARO)",
    officialUrl: 'https://uppsc.up.nic.in',
    summary:
      'Uttar Pradesh Public Service Commission recruitment for Samiksha Adhikari (RO) and Sahayak Samiksha Adhikari (ARO).',
  },
  {
    id: 'job-mpsc-rajyaseva',
    sector: 'state-govt',
    state: 'maharashtra',
    organization: 'MPSC Maharashtra',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'MPSC State Services (Rajyaseva) Prelims',
    vacancies: '524 Posts',
    lastDate: '27 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-18T14:00:00-08:00',
    qualification: "Bachelor's Degree + Marathi Proficiency",
    officialUrl: 'https://mpsc.gov.in',
    summary:
      'Maharashtra Public Service Commission combined civil services examination for Group A and Group B state officers.',
  },
  {
    id: 'job-tnpsc-group4',
    sector: 'state-govt',
    state: 'tamil-nadu',
    organization: 'TNPSC Tamil Nadu',
    badge: 'New',
    badgeVariant: 'success',
    title: 'TNPSC Group-IV (VAO & Typist) Recruitment',
    vacancies: '6,244 Posts',
    lastDate: '30 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-18T10:30:00-08:00',
    qualification: '10th Pass (SSLC) / Typing Certificate',
    officialUrl: 'https://www.tnpsc.gov.in',
    summary:
      'Tamil Nadu Public Service Commission recruitment for Village Administrative Officer, Junior Assistant, and Typist vacancies.',
  },
  {
    id: 'job-kpsc-kas',
    sector: 'state-govt',
    state: 'karnataka',
    organization: 'KPSC Karnataka',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'KPSC Gazetted Probationers (KAS) Exam',
    vacancies: '384 Posts',
    lastDate: '21 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-17T16:50:00-08:00',
    qualification: "Bachelor's Degree in any discipline",
    officialUrl: 'https://kpsc.kar.nic.in',
    summary:
      'Karnataka Public Service Commission recruitment for Group A and Group B Gazetted Probationer posts across Karnataka.',
  },
  {
    id: 'job-bpsc-tre',
    sector: 'state-govt',
    state: 'bihar',
    organization: 'BPSC Bihar',
    badge: 'New',
    badgeVariant: 'success',
    title: 'BPSC School Teacher & Headmaster Posts',
    vacancies: '4,210 Posts',
    lastDate: '29 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-17T13:15:00-08:00',
    qualification: "Bachelor's Degree + B.Ed / D.El.Ed & STET",
    officialUrl: 'https://www.bpsc.bih.nic.in',
    summary:
      'Bihar Public Service Commission recruitment for primary, middle, and senior secondary school teachers across Bihar.',
  },
  {
    id: 'job-rpsc-si',
    sector: 'state-govt',
    state: 'rajasthan',
    organization: 'RPSC Rajasthan',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'RPSC RAS & Sub-Inspector Recruitment',
    vacancies: '1,096 Posts',
    lastDate: '26 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-17T09:45:00-08:00',
    qualification: "Bachelor's Degree in any discipline",
    officialUrl: 'https://rpsc.rajasthan.gov.in',
    summary:
      'Rajasthan Public Service Commission recruitment for Rajasthan Administrative Service and State Police Sub-Inspector posts.',
  },
  {
    id: 'job-wbpsc-clerk',
    sector: 'state-govt',
    state: 'west-bengal',
    organization: 'WBPSC West Bengal',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'WBPSC Clerkship & Miscellaneous Posts',
    vacancies: '2,450 Posts',
    lastDate: '02 Feb 2027',
    lastDateError: false,
    postedAt: '2026-12-16T15:20:00-08:00',
    qualification: '10th Pass (Madhyamik) + Computer Typing',
    officialUrl: 'https://psc.wb.gov.in',
    summary:
      'West Bengal Public Service Commission recruitment for Lower Division Assistant / Clerkship roles in state offices.',
  },
  {
    id: 'job-kerala-psc',
    sector: 'state-govt',
    state: 'kerala',
    organization: 'Kerala PSC',
    badge: 'Active',
    badgeVariant: 'primary',
    title: 'Kerala PSC LDC & Village Field Assistant',
    vacancies: '1,820 Posts',
    lastDate: '31 Jan 2027',
    lastDateError: false,
    postedAt: '2026-12-16T10:00:00-08:00',
    qualification: 'SSLC / Plus Two from recognised board',
    officialUrl: 'https://www.keralapsc.gov.in',
    summary:
      'Kerala Public Service Commission recruitment for Lower Division Clerk and Village Field Assistant posts across Kerala districts.',
  },
  // --- SSC (add 4 -> 5 total) ---
  { id: 'job-ssc-chsl', sector: 'ssc', organization: 'Staff Selection Commission', badge: 'Demo', badgeVariant: 'primary', title: 'SSC CHSL (10+2) LDC, JSA & DEO Recruitment (Demo)', vacancies: '3,712 Posts', lastDate: '19 Jan 2027', postedAt: '2026-12-21T08:00:00+05:30', qualification: '12th Pass / Intermediate', officialUrl: 'https://ssc.gov.in', summary: 'Combined Higher Secondary Level examination for Lower Division Clerk, Junior Secretariat Assistant, and Data Entry Operator posts.' },
  { id: 'job-ssc-mts', sector: 'ssc', organization: 'Staff Selection Commission', badge: 'Demo', badgeVariant: 'success', title: 'SSC MTS & Havaldar (CBIC & CBN) Recruitment (Demo)', vacancies: '9,583 Posts', lastDate: '23 Jan 2027', postedAt: '2026-12-21T07:50:00+05:30', qualification: '10th Pass / Matriculation', officialUrl: 'https://ssc.gov.in', summary: 'Multi-Tasking (Non-Technical) Staff and Havaldar recruitment across central ministries and CBIC/CBN offices.' },
  { id: 'job-ssc-cpo', sector: 'ssc', organization: 'Staff Selection Commission', badge: 'Demo', badgeVariant: 'primary', title: 'SSC CPO Sub-Inspector in Delhi & CAPFs (Demo)', vacancies: '4,187 Posts', lastDate: '26 Jan 2027', postedAt: '2026-12-21T07:40:00+05:30', qualification: "Bachelor's Degree in any discipline", officialUrl: 'https://ssc.gov.in', summary: 'Recruitment for Sub-Inspector (GD) in CAPFs and Sub-Inspector (Executive) in Delhi Police.' },
  { id: 'job-ssc-steno', sector: 'ssc', organization: 'Staff Selection Commission', badge: 'Demo', badgeVariant: 'primary', title: 'SSC Stenographer Grade C & D Online Form (Demo)', vacancies: '2,006 Posts', lastDate: '29 Jan 2027', postedAt: '2026-12-21T07:30:00+05:30', qualification: '12th Pass + Stenography Skill', officialUrl: 'https://ssc.gov.in', summary: 'Recruitment for Grade C and Grade D Stenographers in central government offices.' },
  // --- Banking (add 3 -> 5 total) ---
  { id: 'job-ibps-po', sector: 'banking', organization: 'IBPS Banking', badge: 'Demo', badgeVariant: 'success', title: 'IBPS PO / MT Probationary Officer CRP XV (Demo)', vacancies: '4,455 Posts', lastDate: '21 Jan 2027', postedAt: '2026-12-21T07:20:00+05:30', qualification: 'Any Graduate Degree', officialUrl: 'https://www.ibps.in', summary: 'Common recruitment process for Probationary Officers / Management Trainees across participating public sector banks.' },
  { id: 'job-rbi-grade-b', sector: 'banking', organization: 'Reserve Bank of India', badge: 'Demo', badgeVariant: 'primary', title: 'RBI Officer Grade-B (DR) General Recruitment (Demo)', vacancies: '294 Posts', lastDate: '24 Jan 2027', postedAt: '2026-12-21T07:10:00+05:30', qualification: 'Graduate (60%) / Post Graduate', officialUrl: 'https://opportunities.rbi.org.in', summary: 'Direct recruitment for Grade-B officers in the Reserve Bank of India.' },
  { id: 'job-nabard-gra', sector: 'banking', organization: 'NABARD Bank', badge: 'Demo', badgeVariant: 'primary', title: 'NABARD Grade-A Assistant Manager (RDBS) (Demo)', vacancies: '150 Posts', lastDate: '27 Jan 2027', postedAt: '2026-12-21T07:00:00+05:30', qualification: "Bachelor's Degree / B.Tech / PG", officialUrl: 'https://www.nabard.org', summary: 'Officer recruitment for Rural Development Banking Service in NABARD.' },
  // --- Railways (add 2 -> 5 total) ---
  { id: 'job-rrb-je', sector: 'railways', organization: 'Railway Recruitment Board', badge: 'Demo', badgeVariant: 'success', title: 'RRB Junior Engineer (JE), DMS & CMA Form (Demo)', vacancies: '7,951 Posts', lastDate: '22 Jan 2027', postedAt: '2026-12-20T21:50:00+05:30', qualification: 'Diploma / B.E. / B.Tech Engineering', officialUrl: 'https://www.rrbapply.gov.in', summary: 'Technical recruitment for Junior Engineer, Depot Material Superintendent, and Chemical & Metallurgical Assistant.' },
  { id: 'job-rrc-groupd', sector: 'railways', organization: 'Railway Recruitment Cell', badge: 'Demo', badgeVariant: 'primary', title: 'RRC Railway Group-D (Level-1) Track Maintainer (Demo)', vacancies: '32,438 Posts', lastDate: '04 Feb 2027', postedAt: '2026-12-20T21:40:00+05:30', qualification: '10th Pass / ITI (NCVT/SCVT)', officialUrl: 'https://indianrailways.gov.in', summary: 'Level-1 recruitment across zonal railways for Track Maintainer, Pointsman, and Helper posts.' },
  // --- UPSC (5 cards) ---
  { id: 'job-upsc-cse', sector: 'upsc', organization: 'UPSC', badge: 'Demo', badgeVariant: 'success', title: 'UPSC Civil Services Examination (IAS / IPS / IFS) (Demo)', vacancies: '1,056 Posts', lastDate: '18 Feb 2027', postedAt: '2026-12-20T21:30:00+05:30', qualification: "Bachelor's Degree in any discipline", officialUrl: 'https://upsc.gov.in', summary: 'All-India Civil Services Examination for IAS, IPS, IFS, IRS, and Group A/B central services.' },
  { id: 'job-upsc-capf', sector: 'upsc', organization: 'UPSC', badge: 'Demo', badgeVariant: 'primary', title: 'UPSC CAPF Assistant Commandants (AC) Exam (Demo)', vacancies: '506 Posts', lastDate: '12 Feb 2027', postedAt: '2026-12-20T21:20:00+05:30', qualification: 'Any Graduate Degree', officialUrl: 'https://upsc.gov.in', summary: 'Officer recruitment for BSF, CRPF, CISF, ITBP, and SSB through UPSC.' },
  { id: 'job-upsc-cds', sector: 'upsc', organization: 'UPSC', badge: 'Demo', badgeVariant: 'primary', title: 'UPSC CDS (I) Combined Defence Services Form (Demo)', vacancies: '457 Posts', lastDate: '06 Jan 2027', postedAt: '2026-12-20T21:10:00+05:30', qualification: "Bachelor's Degree / B.Tech", officialUrl: 'https://upsc.gov.in', summary: 'Admission exam for IMA, INA, AFA, and OTA officer training academies.' },
  { id: 'job-upsc-ese', sector: 'upsc', organization: 'UPSC', badge: 'Demo', badgeVariant: 'primary', title: 'UPSC Engineering Services Examination (IES) (Demo)', vacancies: '232 Posts', lastDate: '15 Jan 2027', postedAt: '2026-12-20T21:00:00+05:30', qualification: 'B.E. / B.Tech (Civil, Mech, EE, ECE)', officialUrl: 'https://upsc.gov.in', summary: 'Class-I engineering officer recruitment across Indian government departments.' },
  { id: 'job-upsc-cms', sector: 'upsc', organization: 'UPSC', badge: 'Demo', badgeVariant: 'primary', title: 'UPSC Combined Medical Services (CMS) Exam (Demo)', vacancies: '827 Posts', lastDate: '25 Feb 2027', postedAt: '2026-12-20T20:50:00+05:30', qualification: 'MBBS Degree (Final Year / Completed)', officialUrl: 'https://upsc.gov.in', summary: 'Medical Officer recruitment in Railways, CGHS, and Municipal bodies.' },
  // --- Defence (add 3 -> 5 total) ---
  { id: 'job-icg-ac', sector: 'defence', organization: 'Indian Coast Guard', badge: 'Demo', badgeVariant: 'success', title: 'Indian Coast Guard Assistant Commandant Entry (Demo)', vacancies: '170 Posts', lastDate: '03 Jan 2027', postedAt: '2026-12-20T20:40:00+05:30', qualification: 'B.E. / B.Tech / Graduate', officialUrl: 'https://joinindiancoastguard.cdac.in', summary: 'General Duty and Technical Branch officer entry into the Indian Coast Guard.' },
  { id: 'job-afcat', sector: 'defence', organization: 'Indian Air Force', badge: 'Demo', badgeVariant: 'primary', title: 'AFCAT 01/2027 Flying & Ground Duty Entry (Demo)', vacancies: '304 Posts', lastDate: '14 Jan 2027', postedAt: '2026-12-20T20:30:00+05:30', qualification: 'Graduate / B.Tech (60% marks)', officialUrl: 'https://afcat.cdac.in', summary: 'Commissioned officer entry for Flying, Technical, and Non-Technical Ground Duty branches.' },
  { id: 'job-navy-agniveer', sector: 'defence', organization: 'Indian Navy', badge: 'Demo', badgeVariant: 'primary', title: 'Indian Navy Agniveer SSR & MR Recruitment (Demo)', vacancies: '1,365 Posts', lastDate: '20 Jan 2027', postedAt: '2026-12-20T20:20:00+05:30', qualification: '10th Pass (MR) / 12th PCM (SSR)', officialUrl: 'https://www.joinindiannavy.gov.in', summary: 'Senior Secondary Recruit and Matric Recruit sailor entry into the Indian Navy.' },
  // --- Police (5 cards) ---
  { id: 'job-up-police-si', sector: 'police', state: 'uttar-pradesh', organization: 'UPPRPB Police', badge: 'Demo', badgeVariant: 'success', title: 'UP Police Sub-Inspector (SI) Online Form (Demo)', vacancies: '1,668 Posts', lastDate: '16 Jan 2027', postedAt: '2026-12-20T20:10:00+05:30', qualification: 'Any Graduate Degree', officialUrl: 'https://uppbpb.gov.in', summary: 'Uttar Pradesh Police Sub-Inspector Civil, Platoon Commander, and Fire Officer recruitment.' },
  { id: 'job-ssc-gd-police', sector: 'police', organization: 'CAPF / Police Forces', badge: 'Demo', badgeVariant: 'success', title: 'SSC GD Constable (BSF, CRPF, CISF, ITBP) (Demo)', vacancies: '39,481 Posts', lastDate: '25 Jan 2027', postedAt: '2026-12-20T20:00:00+05:30', qualification: '10th Pass / Matriculation', officialUrl: 'https://ssc.gov.in', summary: 'Constable General Duty recruitment for Central Armed Police Forces and Assam Rifles.' },
  { id: 'job-bihar-police', sector: 'police', state: 'bihar', organization: 'CSBC Bihar Police', badge: 'Demo', badgeVariant: 'primary', title: 'Bihar Police Constable Civil Recruitment (Demo)', vacancies: '19,838 Posts', lastDate: '30 Jan 2027', postedAt: '2026-12-20T19:50:00+05:30', qualification: '12th Pass / Intermediate', officialUrl: 'https://csbc.bih.nic.in', summary: 'Central Selection Board of Constable recruitment for Bihar Police districts.' },
  { id: 'job-delhi-police', sector: 'police', state: 'delhi', organization: 'Delhi Police', badge: 'Demo', badgeVariant: 'primary', title: 'Delhi Police Constable (Executive) Male/Female (Demo)', vacancies: '7,547 Posts', lastDate: '01 Feb 2027', postedAt: '2026-12-20T19:40:00+05:30', qualification: '12th Pass + Valid LMV Driving Licence', officialUrl: 'https://delhipolice.gov.in', summary: 'Constable Executive recruitment in Delhi Police across categories.' },
  { id: 'job-raj-police', sector: 'police', state: 'rajasthan', organization: 'Rajasthan Police', badge: 'Demo', badgeVariant: 'primary', title: 'Rajasthan Police Constable GD & Driver Form (Demo)', vacancies: '3,578 Posts', lastDate: '05 Feb 2027', postedAt: '2026-12-20T19:30:00+05:30', qualification: '12th Pass + CET Qualified', officialUrl: 'https://police.rajasthan.gov.in', summary: 'District police constable, RAC, and telecommunication unit vacancies.' },
  // --- PSU (5 cards) ---
  { id: 'job-ongc-gt', sector: 'psu', organization: 'ONGC PSU', badge: 'Demo', badgeVariant: 'success', title: 'ONGC Graduate Trainee (Engineering & Geo) (Demo)', vacancies: '871 Posts', lastDate: '28 Jan 2027', postedAt: '2026-12-20T19:20:00+05:30', qualification: 'B.E. / B.Tech / M.Sc via GATE', officialUrl: 'https://ongcindia.com', summary: 'Class-I Executive recruitment in Oil and Natural Gas Corporation.' },
  { id: 'job-bhel-et', sector: 'psu', organization: 'BHEL PSU', badge: 'Demo', badgeVariant: 'primary', title: 'BHEL Engineer & Supervisor Trainee Form (Demo)', vacancies: '415 Posts', lastDate: '19 Jan 2027', postedAt: '2026-12-20T19:10:00+05:30', qualification: 'B.E. / B.Tech / Diploma Engineering', officialUrl: 'https://careers.bhel.in', summary: 'Bharat Heavy Electricals Limited trainee recruitment across manufacturing units.' },
  { id: 'job-iocl-exec', sector: 'psu', organization: 'IOCL PSU', badge: 'Demo', badgeVariant: 'primary', title: 'IOCL Officer / Graduate Apprentice Engineer (Demo)', vacancies: '513 Posts', lastDate: '22 Jan 2027', postedAt: '2026-12-20T19:00:00+05:30', qualification: 'B.E. / B.Tech in Mech, Chem, EE, Civil', officialUrl: 'https://iocl.com', summary: 'Indian Oil Corporation recruitment for engineers and officers.' },
  { id: 'job-sail-mt', sector: 'psu', organization: 'SAIL PSU', badge: 'Demo', badgeVariant: 'primary', title: 'SAIL Management Trainee (Technical) Form (Demo)', vacancies: '249 Posts', lastDate: '31 Jan 2027', postedAt: '2026-12-20T18:50:00+05:30', qualification: 'B.E. / B.Tech (65% marks)', officialUrl: 'https://sailcareers.com', summary: 'Steel Authority of India Limited Management Trainee positions at steel plants.' },
  { id: 'job-ntpc-ao', sector: 'psu', organization: 'NTPC Limited PSU', badge: 'Demo', badgeVariant: 'primary', title: 'NTPC Assistant Officer & Engineering Trainee (Demo)', vacancies: '300 Posts', lastDate: '06 Feb 2027', postedAt: '2026-12-20T18:40:00+05:30', qualification: 'B.E. / B.Tech / MBA / CA', officialUrl: 'https://careers.ntpc.co.in', summary: 'Executive trainee and assistant officer vacancies across NTPC power projects.' },
  // --- Teaching (add 4 -> 5 total) ---
  { id: 'job-kvs-teacher', sector: 'teaching', organization: 'KVS Sangathan', badge: 'Demo', badgeVariant: 'success', title: 'KVS PRT, TGT & PGT Teacher Recruitment (Demo)', vacancies: '6,414 Posts', lastDate: '27 Jan 2027', postedAt: '2026-12-20T18:30:00+05:30', qualification: 'Graduate / PG + B.Ed / D.El.Ed & CTET', officialUrl: 'https://kvsangathan.nic.in', summary: 'Kendriya Vidyalaya Sangathan teaching recruitment across India.' },
  { id: 'job-nvs-teacher', sector: 'teaching', organization: 'Navodaya Vidyalaya', badge: 'Demo', badgeVariant: 'primary', title: 'NVS PGT, TGT & Miscellaneous Teachers (Demo)', vacancies: '1,616 Posts', lastDate: '02 Feb 2027', postedAt: '2026-12-20T18:20:00+05:30', qualification: 'Graduate / PG + B.Ed & CTET', officialUrl: 'https://navodaya.gov.in', summary: 'Teaching vacancies in Jawahar Navodaya Vidyalayas nationwide.' },
  { id: 'job-emrs-teacher', sector: 'teaching', organization: 'NESTS / EMRS', badge: 'Demo', badgeVariant: 'primary', title: 'EMRS Principal, PGT, TGT & Hostel Warden (Demo)', vacancies: '4,062 Posts', lastDate: '08 Feb 2027', postedAt: '2026-12-20T18:10:00+05:30', qualification: 'Graduate / PG / B.Ed', officialUrl: 'https://emrs.tribal.gov.in', summary: 'Eklavya Model Residential Schools national teaching staff recruitment.' },
  { id: 'job-ctet-state', sector: 'teaching', organization: 'AWES / Army Schools', badge: 'Demo', badgeVariant: 'primary', title: 'AWES Army Public School TGT/PGT/PRT Screening (Demo)', vacancies: '2,100 Posts', lastDate: '11 Feb 2027', postedAt: '2026-12-20T18:00:00+05:30', qualification: 'Graduate / PG + B.Ed / D.El.Ed', officialUrl: 'https://www.awesindia.com', summary: 'Online screening test for teachers in Army Public Schools.' },
  // --- Insurance (5 cards) ---
  { id: 'job-lic-aao', sector: 'insurance', organization: 'LIC India Insurance', badge: 'Demo', badgeVariant: 'success', title: 'LIC AAO Assistant Administrative Officer (Demo)', vacancies: '300 Posts', lastDate: '20 Jan 2027', postedAt: '2026-12-20T17:50:00+05:30', qualification: "Bachelor's Degree in any discipline", officialUrl: 'https://licindia.in/careers', summary: 'Generalist and Specialist Assistant Administrative Officer vacancies in LIC.' },
  { id: 'job-niacl-ao', sector: 'insurance', organization: 'NIACL Insurance', badge: 'Demo', badgeVariant: 'primary', title: 'NIACL Administrative Officer (Scale-I) Form (Demo)', vacancies: '450 Posts', lastDate: '26 Jan 2027', postedAt: '2026-12-20T17:40:00+05:30', qualification: 'Graduate / PG (60% marks)', officialUrl: 'https://www.newindia.co.in', summary: 'New India Assurance Company recruitment for Generalist & Specialist AO.' },
  { id: 'job-uiic-asst', sector: 'insurance', organization: 'UIIC Insurance', badge: 'Demo', badgeVariant: 'primary', title: 'UIIC 400 Assistant Online Form Recruitment (Demo)', vacancies: '400 Posts', lastDate: '29 Jan 2027', postedAt: '2026-12-20T17:30:00+05:30', qualification: 'Any Graduate Degree + Regional Language', officialUrl: 'https://uiic.co.in', summary: 'United India Insurance Company Assistant clerical recruitment.' },
  { id: 'job-oicl-ao', sector: 'insurance', organization: 'OICL Insurance', badge: 'Demo', badgeVariant: 'primary', title: 'OICL Administrative Officer (AO) Posts (Demo)', vacancies: '596 Posts', lastDate: '03 Feb 2027', postedAt: '2026-12-20T17:20:00+05:30', qualification: 'Graduate / B.Tech / CA / Law', officialUrl: 'https://orientalinsurance.org.in', summary: 'Oriental Insurance Company Limited Scale-I officer vacancies.' },
  { id: 'job-gic-am', sector: 'insurance', organization: 'GIC Re Insurance', badge: 'Demo', badgeVariant: 'primary', title: 'GIC Assistant Manager (Scale-I) Form (Demo)', vacancies: '110 Posts', lastDate: '09 Feb 2027', postedAt: '2026-12-20T17:10:00+05:30', qualification: 'Graduate / B.E. / B.Tech / PG', officialUrl: 'https://www.gicre.in', summary: 'General Insurance Corporation of India Officer Scale-I recruitment.' },
  // --- Engineering (5 cards) ---
  { id: 'job-ssc-je', sector: 'engineering', organization: 'SSC Engineering', badge: 'Demo', badgeVariant: 'success', title: 'SSC Junior Engineer (Civil, Mech, Electrical) (Demo)', vacancies: '1,765 Posts', lastDate: '24 Jan 2027', postedAt: '2026-12-20T17:00:00+05:30', qualification: 'Diploma / B.E. / B.Tech Engineering', officialUrl: 'https://ssc.gov.in', summary: 'Junior Engineer posts in CPWD, MES, BRO, and central departments.' },
  { id: 'job-aai-atc', sector: 'engineering', organization: 'AAI Airport Authority', badge: 'Demo', badgeVariant: 'primary', title: 'AAI Junior Executive (ATC & Engineering) (Demo)', vacancies: '496 Posts', lastDate: '28 Jan 2027', postedAt: '2026-12-20T16:50:00+05:30', qualification: 'B.Sc (Physics/Maths) / B.E. / B.Tech', officialUrl: 'https://www.aai.aero', summary: 'Air Traffic Control and engineering executive vacancies across airports.' },
  { id: 'job-drdo-stab', sector: 'engineering', organization: 'DRDO CEPTAM', badge: 'Demo', badgeVariant: 'primary', title: 'DRDO Senior Technical Assistant-B (STA-B) (Demo)', vacancies: '1,075 Posts', lastDate: '02 Feb 2027', postedAt: '2026-12-20T16:40:00+05:30', qualification: 'Diploma Engineering / B.Sc', officialUrl: 'https://www.drdo.gov.in', summary: 'Technical cadre engineering recruitment across DRDO laboratories.' },
  { id: 'job-nhpc-te', sector: 'engineering', organization: 'NHPC Limited', badge: 'Demo', badgeVariant: 'primary', title: 'NHPC Trainee Engineer (Civil, EE, Mech) (Demo)', vacancies: '248 Posts', lastDate: '05 Feb 2027', postedAt: '2026-12-20T16:30:00+05:30', qualification: 'B.E. / B.Tech via GATE', officialUrl: 'https://www.nhpcindia.com', summary: 'Hydroelectric power project engineering executive recruitment.' },
  { id: 'job-bsnl-jto', sector: 'engineering', organization: 'BSNL Telecom', badge: 'Demo', badgeVariant: 'primary', title: 'BSNL Junior Telecom Officer (JTO) Form (Demo)', vacancies: '540 Posts', lastDate: '12 Feb 2027', postedAt: '2026-12-20T16:20:00+05:30', qualification: 'B.E. / B.Tech (ECE, EE, CS, IT)', officialUrl: 'https://www.bsnl.co.in', summary: 'Telecom engineering officer vacancies across BSNL circles.' },
  // --- IT & Computer (5 cards) ---
  { id: 'job-nic-sci', sector: 'it-computer', organization: 'NIC / MeitY', badge: 'Demo', badgeVariant: 'success', title: 'NIC Scientist-B & Scientific Officer IT (Demo)', vacancies: '598 Posts', lastDate: '25 Jan 2027', postedAt: '2026-12-20T16:10:00+05:30', qualification: 'B.E. / B.Tech (CS/IT) / MCA / M.Sc CS', officialUrl: 'https://www.nielit.gov.in', summary: 'National Informatics Centre software, network, and cybersecurity posts.' },
  { id: 'job-cdac-pe', sector: 'it-computer', organization: 'C-DAC India', badge: 'Demo', badgeVariant: 'primary', title: 'C-DAC Project Engineer (Software & AI/ML) (Demo)', vacancies: '345 Posts', lastDate: '30 Jan 2027', postedAt: '2026-12-20T16:00:00+05:30', qualification: 'B.Tech (CS/IT/ECE) / MCA', officialUrl: 'https://www.cdac.in', summary: 'Software development and cloud engineering roles across C-DAC centres.' },
  { id: 'job-nielit-prog', sector: 'it-computer', organization: 'NIELIT Delhi', badge: 'Demo', badgeVariant: 'primary', title: 'NIELIT System Analyst & Programmer Posts (Demo)', vacancies: '127 Posts', lastDate: '04 Feb 2027', postedAt: '2026-12-20T15:50:00+05:30', qualification: 'B.Tech CS/IT / MCA / M.Sc Computer', officialUrl: 'https://www.nielit.gov.in', summary: 'IT systems, database administration, and full-stack software vacancies.' },
  { id: 'job-sebi-it', sector: 'it-computer', organization: 'SEBI IT', badge: 'Demo', badgeVariant: 'primary', title: 'SEBI Officer Grade-A (Information Technology) (Demo)', vacancies: '48 Posts', lastDate: '07 Feb 2027', postedAt: '2026-12-20T15:40:00+05:30', qualification: 'B.E. / B.Tech (CS/IT) / MCA', officialUrl: 'https://www.sebi.gov.in', summary: 'Information Technology stream officer recruitment at SEBI headquarters.' },
  { id: 'job-ibps-so-it', sector: 'it-computer', organization: 'IBPS Specialist IT', badge: 'Demo', badgeVariant: 'primary', title: 'Public Sector Bank IT Specialist Officer (Demo)', vacancies: '215 Posts', lastDate: '13 Feb 2027', postedAt: '2026-12-20T15:30:00+05:30', qualification: 'B.Tech (CS/IT) / MCA / DOEACC B Level', officialUrl: 'https://www.ibps.in', summary: 'Scale-I IT Officer vacancies handling core banking software & security.' },
  // --- Postal (add 4 -> 5 total) ---
  { id: 'job-post-pa', sector: 'postal', organization: 'India Post', badge: 'Demo', badgeVariant: 'success', title: 'India Post Postal Assistant & Sorting Assistant (Demo)', vacancies: '1,899 Posts', lastDate: '27 Jan 2027', postedAt: '2026-12-20T15:20:00+05:30', qualification: 'Graduation + Computer Knowledge', officialUrl: 'https://www.indiapost.gov.in', summary: 'Postal Assistant and Sorting Assistant recruitment across postal divisions.' },
  { id: 'job-post-pm', sector: 'postal', organization: 'India Post', badge: 'Demo', badgeVariant: 'primary', title: 'India Post Postman & Mail Guard Recruitment (Demo)', vacancies: '1,420 Posts', lastDate: '01 Feb 2027', postedAt: '2026-12-20T15:10:00+05:30', qualification: '12th Pass + Local Language & Driving', officialUrl: 'https://www.indiapost.gov.in', summary: 'Postman and Mail Guard cadre vacancies in India Post circles.' },
  { id: 'job-post-mts', sector: 'postal', organization: 'India Post', badge: 'Demo', badgeVariant: 'primary', title: 'India Post Multi-Tasking Staff (MTS) Form (Demo)', vacancies: '980 Posts', lastDate: '06 Feb 2027', postedAt: '2026-12-20T15:00:00+05:30', qualification: '10th Pass / Matriculation', officialUrl: 'https://www.indiapost.gov.in', summary: 'MTS support roles across RMS and circle postal offices.' },
  { id: 'job-post-insp', sector: 'postal', organization: 'India Post', badge: 'Demo', badgeVariant: 'primary', title: 'Department of Posts Inspector of Posts (LDCE) (Demo)', vacancies: '240 Posts', lastDate: '10 Feb 2027', postedAt: '2026-12-20T14:50:00+05:30', qualification: 'Any Graduate Degree', officialUrl: 'https://www.indiapost.gov.in', summary: 'Inspector cadre supervisory positions within India Post.' },
  // --- Medical (5 cards) ---
  { id: 'job-aiims-norcet', sector: 'medical', organization: 'AIIMS New Delhi', badge: 'Demo', badgeVariant: 'success', title: 'AIIMS NORCET Nursing Officer Online Form (Demo)', vacancies: '3,450 Posts', lastDate: '21 Jan 2027', postedAt: '2026-12-20T14:40:00+05:30', qualification: 'B.Sc Nursing / GNM Diploma', officialUrl: 'https://www.aiimsexams.ac.in', summary: 'Nursing Officer Common Eligibility Test for AIIMS hospitals across India.' },
  { id: 'job-esic-nurse', sector: 'medical', organization: 'ESIC Medical', badge: 'Demo', badgeVariant: 'primary', title: 'ESIC Nursing Officer & Medical Officer Gr-II (Demo)', vacancies: '1,930 Posts', lastDate: '26 Jan 2027', postedAt: '2026-12-20T14:30:00+05:30', qualification: 'B.Sc Nursing / MBBS', officialUrl: 'https://www.esic.gov.in', summary: 'Hospital nursing and medical doctor posts under ESIC India.' },
  { id: 'job-rrb-paramed', sector: 'medical', organization: 'RRB Medical', badge: 'Demo', badgeVariant: 'primary', title: 'RRB Paramedical (Staff Nurse, Pharmacist, Lab) (Demo)', vacancies: '1,376 Posts', lastDate: '31 Jan 2027', postedAt: '2026-12-20T14:20:00+05:30', qualification: 'B.Sc Nursing / D.Pharma / BMLT', officialUrl: 'https://www.rrbapply.gov.in', summary: 'Paramedical medical staff vacancies in Indian Railways hospitals.' },
  { id: 'job-nhm-pharma', sector: 'medical', organization: 'NHM Health Mission', badge: 'Demo', badgeVariant: 'primary', title: 'NHM Community Health Officer (CHO) & Pharmacist (Demo)', vacancies: '2,400 Posts', lastDate: '04 Feb 2027', postedAt: '2026-12-20T14:10:00+05:30', qualification: 'B.Sc Nursing / B.Pharma / D.Pharma', officialUrl: 'https://nhm.gov.in', summary: 'State health mission clinical, nursing, and pharmacy vacancies.' },
  { id: 'job-safdarjung-sr', sector: 'medical', organization: 'Safdarjung Hospital', badge: 'Demo', badgeVariant: 'primary', title: 'Central Govt Hospital Senior Resident Doctors (Demo)', vacancies: '310 Posts', lastDate: '09 Feb 2027', postedAt: '2026-12-20T14:00:00+05:30', qualification: 'MBBS / MD / MS / DNB', officialUrl: 'https://www.vmmc-sjh.nic.in', summary: 'Doctor residency vacancies across clinical departments.' },
  // --- Forest (5 cards) ---
  { id: 'job-upsc-ifos', sector: 'forest', organization: 'UPSC Forest Service', badge: 'Demo', badgeVariant: 'success', title: 'Indian Forest Service (IFoS) Examination (Demo)', vacancies: '150 Posts', lastDate: '18 Feb 2027', postedAt: '2026-12-20T13:50:00+05:30', qualification: 'B.Sc / B.Tech (Science/Forestry/Agri)', officialUrl: 'https://upsc.gov.in', summary: 'All-India Forest Service officer examination conducted by UPSC.' },
  { id: 'job-mp-forest', sector: 'forest', state: 'madhya-pradesh', organization: 'MP Forest Dept', badge: 'Demo', badgeVariant: 'primary', title: 'MP Forest Guard & Kshetra Rakshak Form (Demo)', vacancies: '1,772 Posts', lastDate: '29 Jan 2027', postedAt: '2026-12-20T13:40:00+05:30', qualification: '10th Pass / High School', officialUrl: 'https://esb.mp.gov.in', summary: 'Forest Guard and Wildlife Field Ranger vacancies in Madhya Pradesh.' },
  { id: 'job-uk-forest', sector: 'forest', state: 'uttarakhand', organization: 'UKSSSC Forest', badge: 'Demo', badgeVariant: 'primary', title: 'Uttarakhand Forest Guard & Forester Exam (Demo)', vacancies: '894 Posts', lastDate: '03 Feb 2027', postedAt: '2026-12-20T13:30:00+05:30', qualification: '12th Pass (Science/Agriculture)', officialUrl: 'https://sssc.uk.gov.in', summary: 'Uttarakhand Forest Department wildlife and forest guard recruitment.' },
  { id: 'job-ts-fso', sector: 'forest', state: 'telangana', organization: 'Telangana Forest', badge: 'Demo', badgeVariant: 'primary', title: 'Telangana Forest Beat & Section Officer (Demo)', vacancies: '650 Posts', lastDate: '07 Feb 2027', postedAt: '2026-12-20T13:20:00+05:30', qualification: '12th Pass / Graduation in Botany/Forestry', officialUrl: 'https://www.tspsc.gov.in', summary: 'Forest Beat Officer and Forest Section Officer field posts.' },
  { id: 'job-kar-forest', sector: 'forest', state: 'karnataka', organization: 'Karnataka Forest Dept', badge: 'Demo', badgeVariant: 'primary', title: 'Karnataka Forest Guard & Range Officer (Demo)', vacancies: '540 Posts', lastDate: '12 Feb 2027', postedAt: '2026-12-20T13:10:00+05:30', qualification: '12th Pass / B.Sc Forestry', officialUrl: 'https://aranya.gov.in', summary: 'State forest protection and range management recruitment.' },
  // --- Judiciary (5 cards) ---
  { id: 'job-sci-jca', sector: 'judiciary', organization: 'Supreme Court of India', badge: 'Demo', badgeVariant: 'success', title: 'Supreme Court Junior Court Assistant (JCA) (Demo)', vacancies: '241 Posts', lastDate: '23 Jan 2027', postedAt: '2026-12-20T13:00:00+05:30', qualification: 'Graduate + Typing 35 WPM', officialUrl: 'https://www.sci.gov.in', summary: 'Junior Court Assistant vacancies at the Supreme Court of India, New Delhi.' },
  { id: 'job-ahc-ro', sector: 'judiciary', state: 'uttar-pradesh', organization: 'Allahabad High Court', badge: 'Demo', badgeVariant: 'primary', title: 'Allahabad High Court RO / ARO & Clerk (Demo)', vacancies: '396 Posts', lastDate: '28 Jan 2027', postedAt: '2026-12-20T12:50:00+05:30', qualification: 'Graduate + Computer Diploma', officialUrl: 'https://www.allahabadhighcourt.in', summary: 'Review Officer and Assistant Review Officer judicial staff recruitment.' },
  { id: 'job-dhc-ja', sector: 'judiciary', state: 'delhi', organization: 'Delhi High Court', badge: 'Demo', badgeVariant: 'primary', title: 'Delhi High Court Judicial Assistant & Law (Demo)', vacancies: '127 Posts', lastDate: '02 Feb 2027', postedAt: '2026-12-20T12:40:00+05:30', qualification: 'Graduate / LLB Law Degree', officialUrl: 'https://delhihighcourt.nic.in', summary: 'Court registry and legal research assistant positions in Delhi High Court.' },
  { id: 'job-kerala-hc', sector: 'judiciary', state: 'kerala', organization: 'Kerala High Court', badge: 'Demo', badgeVariant: 'primary', title: 'Kerala High Court Assistant & Office Attendant (Demo)', vacancies: '162 Posts', lastDate: '06 Feb 2027', postedAt: '2026-12-20T12:30:00+05:30', qualification: 'Graduate / SSLC (Attendant)', officialUrl: 'https://hckrecruitment.keralacourts.in', summary: 'Judicial assistant and court support staff vacancies in Kerala.' },
  { id: 'job-dist-court', sector: 'judiciary', state: 'karnataka', organization: 'District Court Judiciary', badge: 'Demo', badgeVariant: 'primary', title: 'District Court Peon, Typist & Stenographer (Demo)', vacancies: '320 Posts', lastDate: '11 Feb 2027', postedAt: '2026-12-20T12:20:00+05:30', qualification: '10th / 12th / Typing Certificate', officialUrl: 'https://districts.ecourts.gov.in', summary: 'Clerical and typist vacancies in district civil and criminal courts.' },
  // --- Research (5 cards) ---
  { id: 'job-drdo-sci', sector: 'research', organization: 'DRDO RAC Research', badge: 'Demo', badgeVariant: 'success', title: 'DRDO Scientist-B Research Fellowship Form (Demo)', vacancies: '181 Posts', lastDate: '26 Jan 2027', postedAt: '2026-12-20T12:10:00+05:30', qualification: 'B.E. / B.Tech / M.Sc via GATE', officialUrl: 'https://rac.gov.in', summary: 'Defence research scientist positions across electronics, aero, and CS.' },
  { id: 'job-barc-oces', sector: 'research', organization: 'BARC Research', badge: 'Demo', badgeVariant: 'primary', title: 'BARC OCES / DGFS Scientific Officer 2027 (Demo)', vacancies: '220 Posts', lastDate: '31 Jan 2027', postedAt: '2026-12-20T12:00:00+05:30', qualification: 'B.E. / B.Tech / M.Sc Science', officialUrl: 'https://www.barc.gov.in', summary: 'Bhabha Atomic Research Centre training school scientific officer intake.' },
  { id: 'job-csir-jrf', sector: 'research', organization: 'CSIR Labs Research', badge: 'Demo', badgeVariant: 'primary', title: 'CSIR Junior Research Fellow (JRF / SRF) (Demo)', vacancies: '350 Posts', lastDate: '04 Feb 2027', postedAt: '2026-12-20T11:50:00+05:30', qualification: 'M.Sc / M.Tech + NET / GATE', officialUrl: 'https://www.csir.res.in', summary: 'Scientific fellowship positions across national CSIR laboratories.' },
  { id: 'job-icmr-ra', sector: 'research', organization: 'ICMR Research', badge: 'Demo', badgeVariant: 'primary', title: 'ICMR Technical & Research Assistant Posts (Demo)', vacancies: '140 Posts', lastDate: '08 Feb 2027', postedAt: '2026-12-20T11:40:00+05:30', qualification: 'B.Sc / M.Sc Life Sciences', officialUrl: 'https://www.icmr.gov.in', summary: 'Biomedical research assistant roles under Indian Council of Medical Research.' },
  { id: 'job-tifr-sa', sector: 'research', organization: 'TIFR Research', badge: 'Demo', badgeVariant: 'primary', title: 'TIFR Scientific Assistant & Lab Fellow (Demo)', vacancies: '75 Posts', lastDate: '12 Feb 2027', postedAt: '2026-12-20T11:30:00+05:30', qualification: 'B.Sc / M.Sc / B.Tech', officialUrl: 'https://www.tifr.res.in', summary: 'Fundamental physics, math, and computer science research support.' },
  // --- Agriculture (5 cards) ---
  { id: 'job-ibps-afo', sector: 'agriculture', organization: 'IBPS Agriculture', badge: 'Demo', badgeVariant: 'success', title: 'IBPS Agriculture Field Officer (AFO) Scale-I (Demo)', vacancies: '884 Posts', lastDate: '22 Jan 2027', postedAt: '2026-12-20T11:20:00+05:30', qualification: 'B.Sc Agriculture / Horticulture / Dairy', officialUrl: 'https://www.ibps.in', summary: 'Agricultural rural credit field officer positions in public sector banks.' },
  { id: 'job-icar-ta', sector: 'agriculture', organization: 'ASRB ICAR', badge: 'Demo', badgeVariant: 'primary', title: 'ICAR ASRB Technical Assistant Agriculture (Demo)', vacancies: '1,393 Posts', lastDate: '27 Jan 2027', postedAt: '2026-12-20T11:10:00+05:30', qualification: 'B.Sc Agriculture / Life Sciences', officialUrl: 'https://www.asrb.org.in', summary: 'Agricultural research institute technical assistant vacancies.' },
  { id: 'job-nsc-trainee', sector: 'agriculture', organization: 'National Seeds Corp', badge: 'Demo', badgeVariant: 'primary', title: 'NSC Management & Agriculture Trainee Form (Demo)', vacancies: '177 Posts', lastDate: '01 Feb 2027', postedAt: '2026-12-20T11:00:00+05:30', qualification: 'B.Sc Agriculture / Diploma / ITI', officialUrl: 'https://www.indiaseeds.com', summary: 'Seed production, quality control, and agriculture farm trainees.' },
  { id: 'job-iffco-agt', sector: 'agriculture', organization: 'IFFCO Agriculture', badge: 'Demo', badgeVariant: 'primary', title: 'IFFCO Agriculture Graduate Trainee (AGT) (Demo)', vacancies: '250 Posts', lastDate: '05 Feb 2027', postedAt: '2026-12-20T10:50:00+05:30', qualification: 'B.Sc Agriculture (Full-Time)', officialUrl: 'https://www.iffco.in', summary: 'Field marketing and farmer advisory graduate trainees across states.' },
  { id: 'job-fci-ag3', sector: 'agriculture', organization: 'Food Corporation (FCI)', badge: 'Demo', badgeVariant: 'primary', title: 'FCI AG-III (Technical / Depot Agriculture) (Demo)', vacancies: '2,100 Posts', lastDate: '10 Feb 2027', postedAt: '2026-12-20T10:40:00+05:30', qualification: 'B.Sc Agriculture / Botany / Chemistry', officialUrl: 'https://fci.gov.in', summary: 'Grain storage quality control and technical depot positions.' },
  // --- Apprenticeship (5 cards) ---
  { id: 'job-rrc-wr-app', sector: 'apprenticeship', state: 'maharashtra', organization: 'RRC Western Railway', badge: 'Demo', badgeVariant: 'success', title: 'RRC Western Railway Act Apprentice Form (Demo)', vacancies: '6,473 Posts', lastDate: '15 Jan 2027', postedAt: '2026-12-20T10:30:00+05:30', qualification: '10th Pass + ITI (NCVT/SCVT)', officialUrl: 'https://www.rrc-wr.com', summary: 'Merit-based trade apprenticeship across workshops and divisions.' },
  { id: 'job-mdl-app', sector: 'apprenticeship', state: 'maharashtra', organization: 'Mazagon Dock Ship', badge: 'Demo', badgeVariant: 'primary', title: 'Mazagon Dock Trade Apprentice Online Form (Demo)', vacancies: '518 Posts', lastDate: '24 Jan 2027', postedAt: '2026-12-20T10:20:00+05:30', qualification: '8th / 10th Pass + ITI Trade', officialUrl: 'https://mazagondock.in', summary: 'Shipbuilding trade apprenticeship for Electrician, Fitter, and Welder.' },
  { id: 'job-hal-app', sector: 'apprenticeship', state: 'karnataka', organization: 'HAL Aerospace', badge: 'Demo', badgeVariant: 'primary', title: 'HAL Graduate & Diploma Technician Apprentice (Demo)', vacancies: '320 Posts', lastDate: '30 Jan 2027', postedAt: '2026-12-20T10:10:00+05:30', qualification: 'Diploma / B.E. / B.Tech', officialUrl: 'https://hal-india.co.in', summary: 'One-year paid engineering apprenticeship at HAL Bangalore divisions.' },
  { id: 'job-bhel-app', sector: 'apprenticeship', organization: 'BHEL Apprenticeship', badge: 'Demo', badgeVariant: 'primary', title: 'BHEL ITI Trade Apprentice Training Intake (Demo)', vacancies: '450 Posts', lastDate: '04 Feb 2027', postedAt: '2026-12-20T10:00:00+05:30', qualification: '10th Pass + ITI Certificate', officialUrl: 'https://careers.bhel.in', summary: 'Hands-on industrial apprenticeship under the Apprentices Act.' },
  { id: 'job-bel-app', sector: 'apprenticeship', organization: 'BEL Electronics', badge: 'Demo', badgeVariant: 'primary', title: 'BEL Graduate & Technician Apprentice Drive (Demo)', vacancies: '184 Posts', lastDate: '08 Feb 2027', postedAt: '2026-12-20T09:50:00+05:30', qualification: 'B.E. / B.Tech / Diploma (ECE, EE, Mech)', officialUrl: 'https://bel-india.in', summary: 'Electronics manufacturing apprenticeship intake at Bharat Electronics.' },
  // --- Other Jobs (5 cards — intentionally avoids primary category keywords) ---
  { id: 'job-epfo-ssa', sector: 'other-jobs', organization: 'EPFO India', badge: 'Demo', badgeVariant: 'success', title: 'EPFO Social Security Assistant (SSA) Form (Demo)', vacancies: '2,674 Posts', lastDate: '25 Jan 2027', postedAt: '2026-12-20T09:40:00+05:30', qualification: "Bachelor's Degree + Typing 35 WPM", officialUrl: 'https://www.epfindia.gov.in', summary: 'Clerical and member service vacancies in Employees Provident Fund Organisation.' },
  { id: 'job-fssai-to', sector: 'other-jobs', organization: 'FSSAI Authority', badge: 'Demo', badgeVariant: 'primary', title: 'FSSAI Technical Officer & Central Food Safety (Demo)', vacancies: '233 Posts', lastDate: '30 Jan 2027', postedAt: '2026-12-20T09:20:00+05:30', qualification: 'B.Sc / M.Sc Food Tech / Chemistry', officialUrl: 'https://www.fssai.gov.in', summary: 'Food safety inspection and regulatory compliance officer roles.' },
  { id: 'job-fci-mgr', sector: 'other-jobs', organization: 'FCI India', badge: 'Demo', badgeVariant: 'primary', title: 'FCI Manager (General, Depot, Accounts) (Demo)', vacancies: '185 Posts', lastDate: '03 Feb 2027', postedAt: '2026-12-20T09:10:00+05:30', qualification: 'Graduate (60%) / CA / MBA', officialUrl: 'https://fci.gov.in', summary: 'Food distribution management and accounts executive vacancies.' },
  { id: 'job-sai-coach', sector: 'other-jobs', organization: 'Sports Authority (SAI)', badge: 'Demo', badgeVariant: 'primary', title: 'SAI Young Professional & Assistant Coach (Demo)', vacancies: '198 Posts', lastDate: '07 Feb 2027', postedAt: '2026-12-20T09:00:00+05:30', qualification: 'Graduate / Diploma in Coaching', officialUrl: 'https://sportsauthorityofindia.nic.in', summary: 'National sports training centre coaching and administrative roles.' },
  { id: 'job-uidai-exec', sector: 'other-jobs', organization: 'UIDAI Authority', badge: 'Demo', badgeVariant: 'primary', title: 'UIDAI Deputy Director & Section Officer (Demo)', vacancies: '64 Posts', lastDate: '12 Feb 2027', postedAt: '2026-12-20T08:50:00+05:30', qualification: 'Graduate / Post Graduate', officialUrl: 'https://uidai.gov.in', summary: 'Administrative and operations vacancies across UIDAI regional offices.' },
];

export const ADMIT_CARD_FILTERS = SUB_NAV_CATEGORIES;

export const ADMIT_CARDS_DATA = [
  {
    id: 'admit-upsc-cse',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Live',
    badgeVariant: 'success',
    title: 'UPSC Civil Services Prelims e-Admit Card 2026',
    field1Label: 'Exam Date',
    field1Value: '28 Dec 2026',
    field1Tabular: true,
    field2Label: 'Status',
    field2Value: 'Released',
    field2Class: 'text-success',
    field3Label: 'Login Required',
    field3Value: 'Registration ID / Roll Number & Date of Birth',
    officialUrl: 'https://upsconline.nic.in',
  },
  {
    id: 'admit-ssc-gd',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Live',
    badgeVariant: 'success',
    title: 'SSC GD Constable PET / PST Hall Ticket',
    field1Label: 'Exam Window',
    field1Value: '02–18 Jan 2027',
    field1Tabular: true,
    field2Label: 'Status',
    field2Value: 'Region-wise Out',
    field2Class: 'text-success',
    field3Label: 'Login Required',
    field3Value: 'Registration Number & Password',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'admit-ctet',
    authority: 'nta',
    organization: 'CBSE CTET Portal',
    badge: 'City Slip',
    badgeVariant: 'primary',
    title: 'CBSE CTET December 2026 Exam City & Admit Card',
    field1Label: 'Exam Date',
    field1Value: '27 Dec 2026',
    field1Tabular: true,
    field2Label: 'Papers',
    field2Value: 'Paper I & II',
    field2Class: 'text-light-on-surface',
    field3Label: 'Login Required',
    field3Value: 'Application Number & Date of Birth',
    officialUrl: 'https://ctet.nic.in',
  },
  {
    id: 'admit-ibps-so',
    authority: 'banking',
    organization: 'IBPS Banking',
    badge: 'Live',
    badgeVariant: 'success',
    title: 'IBPS Specialist Officer (SO) Mains Call Letter',
    field1Label: 'Exam Date',
    field1Value: '29 Dec 2026',
    field1Tabular: true,
    field2Label: 'Status',
    field2Value: 'Available',
    field2Class: 'text-success',
    field3Label: 'Login Required',
    field3Value: 'Registration No. / Roll No. & DOB / Password',
    officialUrl: 'https://www.ibps.in',
  },
  {
    id: 'admit-ugc-net',
    authority: 'nta',
    organization: 'National Testing Agency',
    badge: 'Live',
    badgeVariant: 'success',
    title: 'NTA UGC NET December Cycle Admit Card',
    field1Label: 'Exam Window',
    field1Value: '03–16 Jan 2027',
    field1Tabular: true,
    field2Label: 'Mode',
    field2Value: 'CBT Shift-wise',
    field2Class: 'text-light-on-surface',
    field3Label: 'Login Required',
    field3Value: 'Application Number & Date of Birth',
    officialUrl: 'https://ugcnet.nta.ac.in',
  },
  {
    id: 'admit-rrb-ntpc',
    authority: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'Phase II',
    badgeVariant: 'primary',
    title: 'RRB NTPC Graduate Level CBT-2 E-Call Letter',
    field1Label: 'Exam Date',
    field1Value: '10 Jan 2027',
    field1Tabular: true,
    field2Label: 'City Slip',
    field2Value: 'Active',
    field2Class: 'text-success',
    field3Label: 'Login Required',
    field3Value: 'Registration Number & Date of Birth',
    officialUrl: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'admit-sbi-po',
    authority: 'banking',
    organization: 'State Bank of India',
    badge: 'Live',
    badgeVariant: 'success',
    title: 'SBI Probationary Officer (PO) Interview Call Letter',
    field1Label: 'Schedule',
    field1Value: '05–14 Jan 2027',
    field1Tabular: true,
    field2Label: 'Phase',
    field2Value: 'Phase III',
    field2Class: 'text-light-on-surface',
    field3Label: 'Login Required',
    field3Value: 'Registration No. & Date of Birth',
    officialUrl: 'https://sbi.co.in/web/careers',
  },
  {
    id: 'admit-ssc-steno',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Skill Test',
    badgeVariant: 'primary',
    title: 'SSC Stenographer Grade C & D Skill Test Card',
    field1Label: 'Exam Date',
    field1Value: '12 Jan 2027',
    field1Tabular: true,
    field2Label: 'Status',
    field2Value: 'Released',
    field2Class: 'text-success',
    field3Label: 'Login Required',
    field3Value: 'Roll Number / Registration ID & DOB',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'admit-upsc-cds',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Live',
    badgeVariant: 'success',
    title: 'UPSC Combined Defence Services (CDS I) Admit Card',
    field1Label: 'Exam Date',
    field1Value: '19 Jan 2027',
    field1Tabular: true,
    field2Label: 'Status',
    field2Value: 'Released',
    field2Class: 'text-success',
    field3Label: 'Login Required',
    field3Value: 'Registration ID / Roll Number & Captcha',
    officialUrl: 'https://upsconline.nic.in',
  },
];

export const RESULT_FILTERS = SUB_NAV_CATEGORIES;

export const RESULTS_DATA = [
  {
    id: 'res-ibps-po',
    authority: 'banking',
    organization: 'IBPS Banking',
    badge: 'Declared',
    badgeVariant: 'success',
    title: 'IBPS PO Final Result & Scorecard 2026',
    field1Label: 'Declared On',
    field1Value: '19 Dec 2026',
    field1Tabular: true,
    field2Label: 'Format',
    field2Value: 'Scorecard + Cut-off',
    field2Class: 'text-success',
    field3Label: 'How to Check',
    field3Value: 'Registration No. / Roll No. & Password / DOB',
    officialUrl: 'https://www.ibps.in',
  },
  {
    id: 'res-ssc-chsl',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Merit List',
    badgeVariant: 'success',
    title: 'SSC CHSL Tier-II Final Merit List 2026',
    field1Label: 'Declared On',
    field1Value: '17 Dec 2026',
    field1Tabular: true,
    field2Label: 'Format',
    field2Value: 'Roll No. PDF',
    field2Class: 'text-success',
    field3Label: 'How to Check',
    field3Value: 'Download category-wise PDF & search Roll Number',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'res-upsc-cds',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Declared',
    badgeVariant: 'success',
    title: 'UPSC CDS II Written Examination Result',
    field1Label: 'Declared On',
    field1Value: '15 Dec 2026',
    field1Tabular: true,
    field2Label: 'Next Stage',
    field2Value: 'SSB Interview',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Qualified Roll Numbers & Name List PDF',
    officialUrl: 'https://upsc.gov.in',
  },
  {
    id: 'res-rrb-je',
    authority: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'Zone-wise',
    badgeVariant: 'primary',
    title: 'RRB Junior Engineer (JE) CBT-2 Result & Cut-off',
    field1Label: 'Declared On',
    field1Value: '14 Dec 2026',
    field1Tabular: true,
    field2Label: 'Next Stage',
    field2Value: 'Document Verification',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Select RRB Zone & download shortlisted PDF',
    officialUrl: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'res-sbi-po',
    authority: 'banking',
    organization: 'State Bank of India',
    badge: 'Declared',
    badgeVariant: 'success',
    title: 'SBI PO Mains Examination Result 2026',
    field1Label: 'Declared On',
    field1Value: '12 Dec 2026',
    field1Tabular: true,
    field2Label: 'Next Stage',
    field2Value: 'Phase III Interview',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Roll Number PDF & Interview Schedule',
    officialUrl: 'https://sbi.co.in/web/careers',
  },
  {
    id: 'res-lic-aao',
    authority: 'insurance',
    organization: 'LIC India',
    badge: 'Scorecard',
    badgeVariant: 'primary',
    title: 'LIC AAO Prelims Scorecard & Marks 2026',
    field1Label: 'Declared On',
    field1Value: '10 Dec 2026',
    field1Tabular: true,
    field2Label: 'Format',
    field2Value: 'Sectional Marks',
    field2Class: 'text-success',
    field3Label: 'How to Check',
    field3Value: 'Roll Number / Registration ID & DOB',
    officialUrl: 'https://licindia.in/careers',
  },
  {
    id: 'res-ssc-mts',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Declared',
    badgeVariant: 'success',
    title: 'SSC MTS & Havaldar CBT Final Result',
    field1Label: 'Declared On',
    field1Value: '08 Dec 2026',
    field1Tabular: true,
    field2Label: 'Format',
    field2Value: 'State-wise Cut-off',
    field2Class: 'text-success',
    field3Label: 'How to Check',
    field3Value: 'Login to SSC Portal or view Merit PDF',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'res-upsc-cse-main',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Merit List',
    badgeVariant: 'success',
    title: 'UPSC Civil Services (Main) Written Result',
    field1Label: 'Declared On',
    field1Value: '06 Dec 2026',
    field1Tabular: true,
    field2Label: 'Next Stage',
    field2Value: 'Personality Test',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Download Roll Number-wise Selection List',
    officialUrl: 'https://upsc.gov.in',
  },
  {
    id: 'res-niacl-ao',
    authority: 'insurance',
    organization: 'NIACL / PSU',
    badge: 'Scorecard',
    badgeVariant: 'primary',
    title: 'NIACL Administrative Officer (AO) Final Result',
    field1Label: 'Declared On',
    field1Value: '04 Dec 2026',
    field1Tabular: true,
    field2Label: 'Format',
    field2Value: 'Final Merit PDF',
    field2Class: 'text-success',
    field3Label: 'How to Check',
    field3Value: 'Roll Number & Discipline-wise List',
    officialUrl: 'https://www.newindia.co.in/recruitment',
  },
];

export const ANSWER_KEY_FILTERS = SUB_NAV_CATEGORIES;

export const ANSWER_KEYS_DATA = [
  {
    id: 'key-rrb-ntpc',
    authority: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'Objection Open',
    badgeVariant: 'success',
    title: 'RRB NTPC CBT-1 Official Answer Key 2026',
    field1Label: 'Released On',
    field1Value: '19 Dec 2026',
    field1Tabular: true,
    field2Label: 'Objection Window',
    field2Value: 'Until 25 Dec 2026',
    field2Class: 'text-success tabular-nums',
    field3Label: 'How to Check',
    field3Value: 'Registration No. & Date of Birth for Response Sheet',
    officialUrl: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'key-ssc-cgl',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Response Sheet',
    badgeVariant: 'success',
    title: 'SSC CGL Tier-I Tentative Answer Key 2026',
    field1Label: 'Released On',
    field1Value: '18 Dec 2026',
    field1Tabular: true,
    field2Label: 'Objection Window',
    field2Value: 'Until 23 Dec 2026',
    field2Class: 'text-success tabular-nums',
    field3Label: 'How to Check',
    field3Value: 'Roll Number & Password on SSC Candidate Portal',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'key-upsc-nda',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Final Key',
    badgeVariant: 'primary',
    title: 'UPSC NDA & NA II Official Answer Key PDF',
    field1Label: 'Released On',
    field1Value: '16 Dec 2026',
    field1Tabular: true,
    field2Label: 'Key Format',
    field2Value: 'Set A, B, C & D PDF',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Direct Mathematics & GAT PDF Download (No Login)',
    officialUrl: 'https://upsc.gov.in/examinations/answer-keys',
  },
  {
    id: 'key-ugc-net',
    authority: 'nta',
    organization: 'National Testing Agency',
    badge: 'Provisional',
    badgeVariant: 'success',
    title: 'UGC NET December Cycle Provisional Key',
    field1Label: 'Released On',
    field1Value: '15 Dec 2026',
    field1Tabular: true,
    field2Label: 'Objection Window',
    field2Value: 'Until 22 Dec 2026',
    field2Class: 'text-success tabular-nums',
    field3Label: 'How to Check',
    field3Value: 'Application No. & Date of Birth / Security Pin',
    officialUrl: 'https://ugcnet.nta.ac.in',
  },
  {
    id: 'key-ctet',
    authority: 'nta',
    organization: 'CBSE / CTET',
    badge: 'OMR + Key',
    badgeVariant: 'success',
    title: 'CTET Paper I & II Scanned OMR & Answer Key',
    field1Label: 'Released On',
    field1Value: '13 Dec 2026',
    field1Tabular: true,
    field2Label: 'Key Format',
    field2Value: 'Provisional OMR',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Roll Number & Date of Birth on CTET Portal',
    officialUrl: 'https://ctet.nic.in',
  },
  {
    id: 'key-ssc-gd',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Final Key',
    badgeVariant: 'primary',
    title: 'SSC GD Constable Final Answer Key & Marks',
    field1Label: 'Released On',
    field1Value: '11 Dec 2026',
    field1Tabular: true,
    field2Label: 'Key Format',
    field2Value: 'Final Question Paper',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Candidate Roll Number & Password Login',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'key-rrb-alp',
    authority: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'Response Sheet',
    badgeVariant: 'success',
    title: 'RRB ALP CBT-2 Official Response & Key 2026',
    field1Label: 'Released On',
    field1Value: '09 Dec 2026',
    field1Tabular: true,
    field2Label: 'Key Format',
    field2Value: 'Shift-wise Sheet',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'RRB Zone Login via Registration ID & DOB',
    officialUrl: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'key-rbi-b',
    authority: 'banking',
    organization: 'Reserve Bank of India',
    badge: 'Final Key',
    badgeVariant: 'primary',
    title: 'RBI Grade B Phase-I General Awareness Key',
    field1Label: 'Released On',
    field1Value: '07 Dec 2026',
    field1Tabular: true,
    field2Label: 'Key Format',
    field2Value: 'Official PDF',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'RBI Opportunities Portal Direct Answer Key PDF',
    officialUrl: 'https://opportunities.rbi.org.in',
  },
  {
    id: 'key-upsc-capf',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Final Key',
    badgeVariant: 'primary',
    title: 'UPSC CAPF (AC) Paper-I Official Answer Key',
    field1Label: 'Released On',
    field1Value: '05 Dec 2026',
    field1Tabular: true,
    field2Label: 'Key Format',
    field2Value: 'Series A–D PDF',
    field2Class: 'text-light-on-surface',
    field3Label: 'How to Check',
    field3Value: 'Direct Series-wise Answer Key PDF on UPSC Site',
    officialUrl: 'https://upsc.gov.in/examinations/answer-keys',
  },
];

export const SYLLABUS_FILTERS = SUB_NAV_CATEGORIES;

export const SYLLABUS_DATA = [
  {
    id: 'syl-gate-2027',
    authority: 'engineering',
    organization: 'GATE Organizing Institute',
    badge: 'Updated PDF',
    badgeVariant: 'success',
    title: 'GATE 2027 Subject-Wise Syllabus & Pattern',
    field1Label: 'Exam Cycle',
    field1Value: '2027 Session',
    field1Tabular: true,
    field2Label: 'Coverage',
    field2Value: '30 Test Papers',
    field2Class: 'text-success tabular-nums',
    field3Label: 'Key Subjects',
    field3Value: 'General Aptitude, Engineering Maths & Core Branch PDFs',
    officialUrl: 'https://gate2027.iitk.ac.in',
  },
  {
    id: 'syl-upsc-cse',
    authority: 'upsc',
    organization: 'UPSC Official Portal',
    badge: 'Official PDF',
    badgeVariant: 'primary',
    title: 'UPSC Civil Services (CSE) Prelims & Mains',
    field1Label: 'Stages',
    field1Value: 'Prelims + Mains',
    field1Tabular: false,
    field2Label: 'Papers',
    field2Value: 'GS I–IV & Optional',
    field2Class: 'text-light-on-surface',
    field3Label: 'Key Subjects',
    field3Value: 'Polity, Economy, Ethics, CSAT & Optional Subject Lists',
    officialUrl: 'https://upsc.gov.in/examinations/revised-syllabus-scheme',
  },
  {
    id: 'syl-ssc-cgl',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Revised',
    badgeVariant: 'success',
    title: 'SSC CGL Tier-I & Tier-II Complete Syllabus',
    field1Label: 'Stages',
    field1Value: 'Tier-I & Tier-II',
    field1Tabular: false,
    field2Label: 'Format',
    field2Value: 'New Pattern PDF',
    field2Class: 'text-success',
    field3Label: 'Key Subjects',
    field3Value: 'Quant, Reasoning, English, GA & Computer Knowledge',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'syl-ibps-po',
    authority: 'banking',
    organization: 'IBPS Banking',
    badge: 'Pattern PDF',
    badgeVariant: 'primary',
    title: 'IBPS PO & Clerk Prelims + Mains Syllabus',
    field1Label: 'Stages',
    field1Value: 'Prelims + Mains',
    field1Tabular: false,
    field2Label: 'Sections',
    field2Value: 'Objective + Essay',
    field2Class: 'text-light-on-surface',
    field3Label: 'Key Subjects',
    field3Value: 'Data Interpretation, Reasoning, Banking & Financial GA',
    officialUrl: 'https://www.ibps.in',
  },
  {
    id: 'syl-rrb-ntpc',
    authority: 'railways',
    organization: 'Railway Recruitment Board',
    badge: 'Official PDF',
    badgeVariant: 'primary',
    title: 'RRB NTPC CBT-1 & CBT-2 Official Syllabus',
    field1Label: 'Stages',
    field1Value: 'CBT-1 & CBT-2',
    field1Tabular: false,
    field2Label: 'Marks',
    field2Value: '100 / 120 Marks',
    field2Class: 'text-light-on-surface tabular-nums',
    field3Label: 'Key Subjects',
    field3Value: 'Mathematics, General Intelligence & General Awareness',
    officialUrl: 'https://www.rrbapply.gov.in',
  },
  {
    id: 'syl-jee-main',
    authority: 'engineering',
    organization: 'National Testing Agency',
    badge: 'Updated PDF',
    badgeVariant: 'success',
    title: 'JEE Main 2027 Physics, Chemistry & Maths',
    field1Label: 'Exam Cycle',
    field1Value: 'Jan & Apr 2027',
    field1Tabular: true,
    field2Label: 'Course',
    field2Value: 'B.E. / B.Tech',
    field2Class: 'text-light-on-surface',
    field3Label: 'Key Subjects',
    field3Value: 'NTA Revised Chapter-wise Topics & Weightage PDF',
    officialUrl: 'https://jeemain.nta.nic.in',
  },
  {
    id: 'syl-ssc-chsl',
    authority: 'ssc',
    organization: 'Staff Selection Commission',
    badge: 'Official PDF',
    badgeVariant: 'primary',
    title: 'SSC CHSL (10+2) Tier-I & Tier-II Syllabus',
    field1Label: 'Stages',
    field1Value: 'Tier-I & Tier-II',
    field1Tabular: false,
    field2Label: 'Skill Test',
    field2Value: 'Typing / DEO',
    field2Class: 'text-light-on-surface',
    field3Label: 'Key Subjects',
    field3Value: 'English Language, General Intelligence & Quant',
    officialUrl: 'https://ssc.gov.in',
  },
  {
    id: 'syl-ctet',
    authority: 'railways',
    organization: 'CBSE / CTET',
    badge: 'Official PDF',
    badgeVariant: 'primary',
    title: 'CTET Paper I & II Complete Syllabus PDF',
    field1Label: 'Papers',
    field1Value: 'Paper I & II',
    field1Tabular: false,
    field2Label: 'Questions',
    field2Value: '150 MCQs Each',
    field2Class: 'text-light-on-surface tabular-nums',
    field3Label: 'Key Subjects',
    field3Value: 'Child Development, Languages, Maths, EVS & Science',
    officialUrl: 'https://ctet.nic.in',
  },
  {
    id: 'syl-sbi-po',
    authority: 'banking',
    organization: 'State Bank of India',
    badge: 'Pattern PDF',
    badgeVariant: 'primary',
    title: 'SBI PO Prelims, Mains & Interview Syllabus',
    field1Label: 'Stages',
    field1Value: '3 Selection Phases',
    field1Tabular: false,
    field2Label: 'Format',
    field2Value: 'Objective + GD/PI',
    field2Class: 'text-light-on-surface',
    field3Label: 'Key Subjects',
    field3Value: 'Data Analysis, Reasoning, Economy & Psychometric Test',
    officialUrl: 'https://sbi.co.in/web/careers',
  },
];
