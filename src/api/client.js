function normalizeApiBaseUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (!isHttps && !isLocalHttp) {
      return '';
    }
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  } catch {
    return '';
  }
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);
const API_TIMEOUT_MS = 8000;
const USERS_STORAGE_KEY = 'abc_registered_users_v1';
const SESSION_STORAGE_KEY = 'abc_auth_session_v1';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOKEN_STORAGE_KEY = 'abc_auth_token_v1';

// Signed API session token is kept in memory and persisted alongside session storage
// so authenticated actions continue working after a browser refresh.
let inMemoryAuthToken = '';

function readStoredAuthToken() {
  if (inMemoryAuthToken) return inMemoryAuthToken;
  try {
    const raw =
      localStorage.getItem(TOKEN_STORAGE_KEY) ||
      sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
      '';
    inMemoryAuthToken = raw;
    return raw;
  } catch {
    return '';
  }
}

function saveStoredAuthToken(token, rememberMe = true) {
  const clean = String(token || '').trim();
  inMemoryAuthToken = clean;
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    if (!clean) return;
    if (rememberMe) {
      localStorage.setItem(TOKEN_STORAGE_KEY, clean);
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, clean);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export const isBackendConfigured = () => Boolean(API_BASE_URL);

function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  const token = readStoredAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function apiFetch(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt() {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(bytes);
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return bytesToHex(new Uint8Array(digest));
  }
  // Lightweight deterministic fallback only if Web Crypto is unavailable
  let h1 = 0xdeadbeef ^ data.length;
  let h2 = 0x41c6ce57 ^ data.length;
  for (let i = 0; i < data.length; i += 1) {
    const ch = data[i];
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function readLocalUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

function saveSession(user, rememberMe = true) {
  try {
    const payload = JSON.stringify({ user, loggedInAt: new Date().toISOString() });
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, payload);
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, payload);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredSession() {
  try {
    const raw =
      localStorage.getItem(SESSION_STORAGE_KEY) ||
      sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.user?.email ? parsed.user : null;
  } catch {
    return null;
  }
}

export function clearStoredSession() {
  inMemoryAuthToken = '';
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function normalizeInterests(value, fallbackSingle = '') {
  const source = Array.isArray(value)
    ? value
    : fallbackSingle
    ? [fallbackSingle]
    : [];
  const cleaned = [];
  for (const item of source.slice(0, 20)) {
    const slug = String(item || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .slice(0, 40);
    if (slug && slug !== 'all' && !cleaned.includes(slug)) {
      cleaned.push(slug);
    }
  }
  return cleaned;
}

function sanitizeUser(user) {
  const examInterest = String(user.examInterest || '').trim().toLowerCase();
  const jobInterests = normalizeInterests(user.jobInterests, examInterest);
  const mobile = String(user.mobile || '').replace(/\D/g, '').slice(-10);
  return {
    id: user.id || '',
    name: user.name || '',
    email: user.email || '',
    mobile,
    mobileAlertsOptIn:
      typeof user.mobileAlertsOptIn === 'boolean'
        ? user.mobileAlertsOptIn && Boolean(mobile)
        : Boolean(mobile),
    examInterest: examInterest === 'all' ? '' : examInterest || jobInterests[0] || '',
    qualification: String(user.qualification || 'any').trim().toLowerCase() || 'any',
    location: String(user.location || 'all').trim().toLowerCase() || 'all',
    jobInterests,
    emailVerified: Boolean(user.emailVerified),
  };
}

async function fetchCollection(endpoint, key) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await apiFetch(`/${endpoint}/`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${endpoint}.`);
  }
  const data = await response.json();
  return Array.isArray(data[key]) && data[key].length > 0 ? data[key] : null;
}

export const fetchUpdates = () => fetchCollection('updates', 'updates');
export const fetchJobs = () => fetchCollection('jobs', 'jobs');
export const fetchAdmitCards = () => fetchCollection('admit-cards', 'admitCards');
export const fetchResults = () => fetchCollection('results', 'results');
export const fetchAnswerKeys = () => fetchCollection('answer-keys', 'answerKeys');
export const fetchSyllabus = () => fetchCollection('syllabus', 'syllabus');

export async function searchPortalListings(query, category = '') {
  if (!API_BASE_URL) return null;
  const params = new URLSearchParams({ q: String(query || '').trim() });
  if (category) params.set('category', String(category).trim());
  const response = await apiFetch(`/search/?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) return null;
  const data = await response.json().catch(() => ({}));
  return Array.isArray(data.results) ? data.results : null;
}

export async function fetchReadiness() {
  if (!API_BASE_URL) return null;
  const response = await apiFetch('/ready/', {
    headers: { Accept: 'application/json' },
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, ...data };
}

export async function fetchJobCategories() {
  if (!API_BASE_URL) return null;
  const response = await apiFetch('/jobs/categories/', {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) return null;
  const data = await response.json().catch(() => ({}));
  return Array.isArray(data.categories) ? data.categories : null;
}

export async function searchJobs({
  q = '',
  category = '',
  state = '',
  qualification = '',
  page = 1,
  pageSize = 20,
} = {}) {
  if (!API_BASE_URL) return null;
  const params = new URLSearchParams();
  if (q) params.set('q', String(q).trim());
  if (category && category !== 'all') params.set('category', String(category).trim());
  if (state && state !== 'all') params.set('state', String(state).trim());
  if (qualification && qualification !== 'any') params.set('qualification', String(qualification).trim());
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  const response = await apiFetch(`/jobs/search/?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

export async function fetchRecommendations({
  qualification = '',
  location = '',
  interests = [],
  skills = [],
  limit = 12,
  minScore = 0,
} = {}) {
  if (!API_BASE_URL) return null;
  const params = new URLSearchParams();
  if (qualification) params.set('qualification', String(qualification).trim());
  if (location) params.set('location', String(location).trim());
  if (Array.isArray(interests) && interests.length > 0) {
    params.set('interests', interests.join(','));
  }
  if (Array.isArray(skills) && skills.length > 0) {
    params.set('skills', skills.join(','));
  }
  params.set('limit', String(limit));
  if (minScore > 0) params.set('minScore', String(minScore));
  const response = await apiFetch(`/recommendations/?${params.toString()}`, {
    headers: getAuthHeaders({ Accept: 'application/json' }),
  });
  if (!response.ok) return null;
  return response.json().catch(() => null);
}

export async function syncUserPreferences(payload = {}) {
  if (!API_BASE_URL || !readStoredAuthToken()) {
    return { ok: false, skipped: true };
  }
  try {
    const response = await apiFetch('/me/preferences/', {
      method: 'PATCH',
      headers: getAuthHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, message: data.error || 'Could not sync preferences.' };
    }
    return { ok: true, user: data.user ? sanitizeUser(data.user) : null };
  } catch {
    return { ok: false, message: 'Could not reach the server to sync preferences.' };
  }
}

export async function loginWithCredentials(email, password, rememberMe = true) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  if (!password) {
    return { ok: false, message: 'Enter your password.' };
  }

  if (API_BASE_URL) {
    let response;
    try {
      response = await apiFetch('/auth/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
    } catch {
      return {
        ok: false,
        message: 'Could not reach the server. Please verify the API service is online and CORS is configured.',
      };
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        message: data.error || 'Invalid email or password.',
      };
    }

    if (data.token) {
      saveStoredAuthToken(String(data.token), rememberMe);
    }
    const user = sanitizeUser(data.user || { email: normalizedEmail });
    saveSession(user, rememberMe);
    return { ok: true, user };
  }

  const users = readLocalUsers();
  const existing = users.find((u) => u.email === normalizedEmail);
  if (!existing) {
    return {
      ok: false,
      message: 'No account found with this email. Please register first.',
    };
  }

  const candidateHash = await hashPassword(password, existing.salt);
  if (candidateHash !== existing.passwordHash) {
    return { ok: false, message: 'Incorrect password. Please try again.' };
  }

  const user = sanitizeUser(existing);
  saveSession(user, rememberMe);
  return { ok: true, user };
}

export async function registerAccount({
  name,
  email,
  password,
  mobile = '',
  mobileAlertsOptIn = true,
  examInterest = '',
  qualification = 'any',
  location = 'all',
  jobInterests = [],
  rememberMe = true,
}) {
  const cleanName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const cleanMobile = String(mobile || '').replace(/\D/g, '');
  const cleanOptIn = Boolean(cleanMobile) && Boolean(mobileAlertsOptIn);
  const cleanQualification = String(qualification || 'any').trim().toLowerCase() || 'any';
  const cleanLocation = String(location || 'all').trim().toLowerCase() || 'all';
  const cleanInterests = normalizeInterests(jobInterests, examInterest);
  const cleanPrimaryInterest =
    String(examInterest || '').trim().toLowerCase() || cleanInterests[0] || '';

  if (cleanName.length < 2) {
    return { ok: false, message: 'Enter your full name.' };
  }
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' };
  }
  if (cleanMobile && cleanMobile.length !== 10) {
    return { ok: false, message: 'Mobile number must be 10 digits or left blank.' };
  }

  if (API_BASE_URL) {
    let response;
    try {
      response = await apiFetch('/auth/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: cleanName,
          email: normalizedEmail,
          password,
          mobile: cleanMobile,
          mobileAlertsOptIn: cleanOptIn,
          examInterest: cleanPrimaryInterest === 'all' ? '' : cleanPrimaryInterest,
          qualification: cleanQualification,
          location: cleanLocation,
          jobInterests: cleanInterests,
        }),
      });
    } catch {
      return {
        ok: false,
        message: 'Could not reach the server. Please verify the API service is online and CORS is configured.',
      };
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        message: data.error || 'Could not create account.',
      };
    }

    if (data.token) {
      saveStoredAuthToken(String(data.token), rememberMe);
    }
    const user = sanitizeUser(
      data.user || {
        name: cleanName,
        email: normalizedEmail,
        mobile: cleanMobile,
        mobileAlertsOptIn: cleanOptIn,
        examInterest: cleanPrimaryInterest,
        qualification: cleanQualification,
        location: cleanLocation,
        jobInterests: cleanInterests,
      }
    );
    saveSession(user, rememberMe);
    const welcomeMsg =
      data.message ||
      `Welcome, ${cleanName}! Your account has been created and a welcome message has been sent to ${normalizedEmail}.`;
    return { ok: true, user, message: welcomeMsg, notifications: data.notifications || null };
  }

  const users = readLocalUsers();
  if (users.some((u) => u.email === normalizedEmail)) {
    return {
      ok: false,
      message: 'An account with this email already exists. Please sign in.',
    };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const newUser = {
    id: `local-${Date.now()}`,
    name: cleanName,
    email: normalizedEmail,
    mobile: cleanMobile,
    mobileAlertsOptIn: cleanOptIn,
    examInterest: cleanPrimaryInterest === 'all' ? '' : cleanPrimaryInterest,
    qualification: cleanQualification,
    location: cleanLocation,
    jobInterests: cleanInterests,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeLocalUsers([...users, newUser]);
  const user = sanitizeUser(newUser);
  saveSession(user, rememberMe);
  return {
    ok: true,
    user,
    message: `Welcome, ${cleanName}! Your account has been created. A welcome message has been queued for ${normalizedEmail}.`,
  };
}

export async function requestPasswordResetCode(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, message: 'Enter a valid registered email address.' };
  }
  if (!API_BASE_URL) {
    return {
      ok: true,
      localOnly: true,
      message: 'Local development mode: you can update your password directly below.',
    };
  }
  try {
    const response = await apiFetch('/auth/request-reset/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email: normalizedEmail }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, message: data.error || 'Could not request reset code.' };
    }
    return {
      ok: true,
      message: data.message || 'Verification code requested.',
      devResetCode: data.devResetCode || '',
    };
  } catch {
    return {
      ok: false,
      message: 'Could not reach the server. Please verify the API service is online and CORS is configured.',
    };
  }
}

export async function resetAccountPassword({ email, newPassword, resetCode = '' }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    return { ok: false, message: 'Enter a valid registered email address.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, message: 'New password must be at least 6 characters.' };
  }

  if (API_BASE_URL) {
    let response;
    try {
      response = await apiFetch('/auth/forgot-password/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: normalizedEmail,
          newPassword,
          resetCode: String(resetCode || '').trim(),
        }),
      });
    } catch {
      return {
        ok: false,
        message: 'Could not reach the server. Please verify the API service is online and CORS is configured.',
      };
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        message: data.error || 'Could not reset password.',
      };
    }

    return { ok: true, message: data.message || 'Password updated successfully.' };
  }

  const users = readLocalUsers();
  const index = users.findIndex((u) => u.email === normalizedEmail);
  if (index === -1) {
    return {
      ok: false,
      message: 'No account found with this email address.',
    };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  users[index] = {
    ...users[index],
    salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  writeLocalUsers(users);
  return { ok: true, message: 'Password updated successfully. You can now sign in.' };
}

export async function updateUserAlertProfile({
  qualification = 'any',
  location = 'all',
  jobInterests = [],
}) {
  const cleanQualification = String(qualification || 'any').trim().toLowerCase() || 'any';
  const cleanLocation = String(location || 'all').trim().toLowerCase() || 'all';
  const cleanInterests = normalizeInterests(jobInterests);
  const primaryInterest = cleanInterests[0] || '';
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }

  const updatedUser = sanitizeUser({
    ...sessionUser,
    qualification: cleanQualification,
    location: cleanLocation,
    jobInterests: cleanInterests,
    examInterest: primaryInterest,
  });
  const rememberInLocal = Boolean(localStorage.getItem(SESSION_STORAGE_KEY));
  saveSession(updatedUser, rememberInLocal);

  if (!API_BASE_URL) {
    const users = readLocalUsers();
    const index = users.findIndex((u) => u.email === sessionUser.email.toLowerCase());
    if (index !== -1) {
      users[index] = {
        ...users[index],
        qualification: cleanQualification,
        location: cleanLocation,
        jobInterests: cleanInterests,
        examInterest: primaryInterest,
        updatedAt: new Date().toISOString(),
      };
      writeLocalUsers(users);
    }
  } else {
    await syncUserPreferences({
      qualification: cleanQualification,
      location: cleanLocation,
      jobInterests: cleanInterests,
      examInterest: primaryInterest,
    });
  }

  return { ok: true, user: updatedUser };
}

export async function updateUserMobileSettings({ mobile, mobileAlertsOptIn, alertPrefs }) {
  const cleanMobile = String(mobile || '').replace(/\D/g, '');
  if (cleanMobile && !/^[6-9]\d{9}$/.test(cleanMobile)) {
    return { ok: false, message: 'Enter a valid 10-digit Indian mobile number.' };
  }
  const cleanOptIn = Boolean(cleanMobile) && Boolean(mobileAlertsOptIn);
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }

  const updatedUser = sanitizeUser({
    ...sessionUser,
    mobile: cleanMobile,
    mobileAlertsOptIn: cleanOptIn,
  });
  const rememberInLocal = Boolean(localStorage.getItem(SESSION_STORAGE_KEY));
  saveSession(updatedUser, rememberInLocal);

  if (!API_BASE_URL) {
    const users = readLocalUsers();
    const index = users.findIndex((u) => u.email === sessionUser.email.toLowerCase());
    if (index !== -1) {
      users[index] = {
        ...users[index],
        mobile: cleanMobile,
        mobileAlertsOptIn: cleanOptIn,
        updatedAt: new Date().toISOString(),
      };
      writeLocalUsers(users);
    }
    return { ok: true, user: updatedUser };
  }

  const payload = {
    mobile: cleanMobile,
    mobileAlertsOptIn: cleanOptIn,
  };
  if (alertPrefs && typeof alertPrefs === 'object') {
    payload.alertPrefs = alertPrefs;
  }
  const syncRes = await syncUserPreferences(payload);
  if (!syncRes.ok && !syncRes.skipped) {
    return { ok: false, message: syncRes.message || 'Could not update mobile alert settings.' };
  }
  return { ok: true, user: syncRes.user || updatedUser };
}

export async function updateUserExamInterest(examInterest) {
  const cleanInterest = String(examInterest || '').trim().toLowerCase();
  const normalized = cleanInterest === 'all' ? '' : cleanInterest;
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }

  const updatedUser = sanitizeUser({
    ...sessionUser,
    examInterest: normalized,
    jobInterests: normalized ? [normalized] : [],
  });
  const rememberInLocal = Boolean(localStorage.getItem(SESSION_STORAGE_KEY));
  saveSession(updatedUser, rememberInLocal);

  if (!API_BASE_URL) {
    const users = readLocalUsers();
    const index = users.findIndex((u) => u.email === sessionUser.email.toLowerCase());
    if (index !== -1) {
      users[index] = {
        ...users[index],
        examInterest: normalized,
        jobInterests: normalized ? [normalized] : [],
        updatedAt: new Date().toISOString(),
      };
      writeLocalUsers(users);
    }
  } else {
    await syncUserPreferences({
      examInterest: normalized,
      jobInterests: normalized ? [normalized] : [],
    });
  }

  return { ok: true, user: updatedUser };
}

export async function updateUserEmail({ newEmail, password }) {
  const normalizedNew = String(newEmail || '').trim().toLowerCase();
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }
  if (!EMAIL_PATTERN.test(normalizedNew)) {
    return { ok: false, message: 'Enter a valid new email address.' };
  }
  if (!password) {
    return { ok: false, message: 'Enter your current password to confirm.' };
  }
  const currentEmail = sessionUser.email.toLowerCase();
  if (normalizedNew === currentEmail) {
    return { ok: false, message: 'New email must be different from your current email.' };
  }

  const rememberInLocal = Boolean(localStorage.getItem(SESSION_STORAGE_KEY));

  if (API_BASE_URL) {
    let response;
    try {
      response = await apiFetch('/me/email/', {
        method: 'POST',
        headers: getAuthHeaders({
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
        body: JSON.stringify({ newEmail: normalizedNew, password }),
      });
    } catch {
      return {
        ok: false,
        message: 'Could not reach the server. Please verify the API service is online and CORS is configured.',
      };
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, message: data.error || 'Could not update email address.' };
    }
    if (data.token) {
      saveStoredAuthToken(String(data.token), rememberInLocal);
    }
    const updatedUser = sanitizeUser(data.user || { ...sessionUser, email: normalizedNew });
    saveSession(updatedUser, rememberInLocal);
    return {
      ok: true,
      user: updatedUser,
      previousEmail: currentEmail,
      message: data.message || 'Email address updated successfully.',
    };
  }

  const users = readLocalUsers();
  const index = users.findIndex((u) => u.email === currentEmail);
  if (index === -1) {
    return { ok: false, message: 'Account not found. Please sign in again.' };
  }
  const candidateHash = await hashPassword(password, users[index].salt);
  if (candidateHash !== users[index].passwordHash) {
    return { ok: false, message: 'Current password is incorrect.' };
  }
  if (users.some((u, idx) => idx !== index && u.email === normalizedNew)) {
    return { ok: false, message: 'An account with that email already exists.' };
  }

  users[index] = {
    ...users[index],
    email: normalizedNew,
    emailVerified: false,
    updatedAt: new Date().toISOString(),
  };
  writeLocalUsers(users);
  const updatedUser = sanitizeUser({ ...sessionUser, email: normalizedNew, emailVerified: false });
  saveSession(updatedUser, rememberInLocal);
  return {
    ok: true,
    user: updatedUser,
    previousEmail: currentEmail,
    message: 'Email address updated successfully.',
  };
}

export async function submitContactMessage({ name, email, subject, message }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanSubject = String(subject || '').trim();
  const cleanMessage = String(message || '').trim();

  if (cleanName.length < 2) {
    return { ok: false, message: 'Enter your full name.' };
  }
  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  if (cleanSubject.length < 3) {
    return { ok: false, message: 'Enter a short subject line.' };
  }
  if (cleanMessage.length < 10) {
    return { ok: false, message: 'Enter at least 10 characters in your message.' };
  }

  if (!API_BASE_URL) {
    return {
      ok: true,
      localOnly: true,
      message: 'Message recorded in preview mode. Connect the Flask backend to store messages in MySQL.',
    };
  }

  try {
    const response = await apiFetch('/contact/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, message: data.error || 'Could not send message.' };
    }
    return { ok: true, message: data.message || 'Thank you! Your message has been received.' };
  } catch {
    return {
      ok: false,
      message: 'Could not reach the server. Please try again later or use our email link.',
    };
  }
}

export async function requestEmailVerification() {
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }
  if (!API_BASE_URL) {
    return {
      ok: true,
      localOnly: true,
      message: 'Preview mode: enter 123456 below to mark your email verified locally.',
      devVerificationCode: '123456',
    };
  }
  try {
    const response = await apiFetch('/auth/request-email-verification/', {
      method: 'POST',
      headers: getAuthHeaders({ Accept: 'application/json' }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, message: data.error || 'Could not request verification code.' };
    }
    return {
      ok: true,
      message: data.message || 'Verification code sent.',
      devVerificationCode: data.devVerificationCode || '',
      user: data.user ? sanitizeUser(data.user) : null,
    };
  } catch {
    return { ok: false, message: 'Could not reach the server.' };
  }
}

export async function verifyEmailAddress(code) {
  const cleanCode = String(code || '').trim();
  if (!cleanCode) {
    return { ok: false, message: 'Enter the 6-digit verification code.' };
  }
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }
  const rememberInLocal = Boolean(localStorage.getItem(SESSION_STORAGE_KEY));

  if (!API_BASE_URL) {
    if (cleanCode !== '123456') {
      return { ok: false, message: 'Invalid code. In preview mode, use 123456.' };
    }
    const users = readLocalUsers();
    const index = users.findIndex((u) => u.email === sessionUser.email.toLowerCase());
    if (index !== -1) {
      users[index] = { ...users[index], emailVerified: true, updatedAt: new Date().toISOString() };
      writeLocalUsers(users);
    }
    const updatedUser = sanitizeUser({ ...sessionUser, emailVerified: true });
    saveSession(updatedUser, rememberInLocal);
    return { ok: true, user: updatedUser, message: 'Email verified successfully.' };
  }

  try {
    const response = await apiFetch('/auth/verify-email/', {
      method: 'POST',
      headers: getAuthHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify({ code: cleanCode }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false, message: data.error || 'Could not verify email.' };
    }
    const updatedUser = sanitizeUser(data.user || { ...sessionUser, emailVerified: true });
    saveSession(updatedUser, rememberInLocal);
    return { ok: true, user: updatedUser, message: data.message || 'Email verified successfully.' };
  } catch {
    return { ok: false, message: 'Could not reach the server.' };
  }
}

export async function deleteUserAccount(password) {
  const sessionUser = getStoredSession();
  if (!sessionUser?.email) {
    return { ok: false, message: 'No active session.' };
  }
  if (!password) {
    return { ok: false, message: 'Enter your current password to confirm deletion.' };
  }

  if (API_BASE_URL) {
    try {
      const response = await apiFetch('/me/delete-account/', {
        method: 'POST',
        headers: getAuthHeaders({
          'Content-Type': 'application/json',
          Accept: 'application/json',
        }),
        body: JSON.stringify({ password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        return { ok: false, message: data.error || 'Could not delete account.' };
      }
      inMemoryAuthToken = '';
      clearStoredSession();
      return { ok: true, message: data.message || 'Account permanently deleted.' };
    } catch {
      return { ok: false, message: 'Could not reach the server.' };
    }
  }

  const users = readLocalUsers();
  const currentEmail = sessionUser.email.toLowerCase();
  const existing = users.find((u) => u.email === currentEmail);
  if (!existing) {
    return { ok: false, message: 'Account not found.' };
  }
  const candidateHash = await hashPassword(password, existing.salt);
  if (candidateHash !== existing.passwordHash) {
    return { ok: false, message: 'Current password is incorrect.' };
  }
  writeLocalUsers(users.filter((u) => u.email !== currentEmail));
  clearStoredSession();
  return { ok: true, message: 'Account permanently deleted.' };
}

export async function logoutAccount() {
  if (API_BASE_URL) {
    try {
      await apiFetch('/auth/logout/', {
        method: 'POST',
        headers: getAuthHeaders({ Accept: 'application/json' }),
      });
    } catch {
      // Clear local session even if backend call fails
    }
  }
  inMemoryAuthToken = '';
  clearStoredSession();
  return { ok: true };
}
