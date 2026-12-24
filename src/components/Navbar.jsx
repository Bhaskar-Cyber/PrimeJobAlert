import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  KeyRound,
  LogIn,
  LogOut,
  Mic,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

const RECENT_KEY = 'pja_recent_searches_v1';

function readRecentSearches() {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((s) => typeof s === 'string' && s.trim()).slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term) {
  const clean = String(term || '').trim();
  if (!clean) return readRecentSearches();
  try {
    const prev = readRecentSearches().filter((s) => s.toLowerCase() !== clean.toLowerCase());
    const next = [clean, ...prev].slice(0, 5);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [clean];
  }
}

const POPULAR_SEARCHES = [
  'SSC CGL',
  'RRB NTPC',
  'IBPS PO',
  'UPSC',
  '10th Pass',
  '12th Pass',
  'Police',
  'Banking',
  'Railway',
  'Teaching',
];

function buildSearchMatches(query, searchData) {
  const q = String(query || '').trim().toLowerCase();
  if (!q || !searchData) return { items: [], total: 0 };

  const jobs = (searchData.jobs || [])
    .filter((j) =>
      `${j.title || ''} ${j.organization || ''} ${j.qualification || ''} ${j.sector || ''} ${j.state || ''}`
        .toLowerCase()
        .includes(q)
    )
    .map((j) => ({
      key: `job-${j.id}`,
      type: 'job',
      badge: 'JOB',
      sectionName: 'Latest Jobs',
      title: j.title,
      meta: [j.organization, j.vacancies, j.lastDate ? `Last: ${j.lastDate}` : '']
        .filter(Boolean)
        .join(' · '),
      record: j,
    }));

  const mapPortal = (arr, type, badge, sectionName) =>
    (arr || [])
      .filter((it) =>
        `${it.title || ''} ${it.organization || ''} ${it.category || ''} ${it.state || ''}`
          .toLowerCase()
          .includes(q)
      )
      .map((it) => ({
        key: `${type}-${it.id}`,
        type,
        badge,
        sectionName,
        title: it.title,
        meta: [it.organization, it.field1Value].filter(Boolean).join(' · '),
        record: it,
      }));

  const admit = mapPortal(searchData.admitCards, 'admit', 'ADMIT', 'Admit Card');
  const results = mapPortal(searchData.results, 'result', 'RESULT', 'Results');
  const keys = mapPortal(searchData.answerKeys, 'key', 'KEY', 'Answer Key');
  const syl = mapPortal(searchData.syllabus, 'syllabus', 'SYLLABUS', 'Syllabus');

  const total = jobs.length + admit.length + results.length + keys.length + syl.length;
  const items = [
    ...jobs.slice(0, 5),
    ...admit.slice(0, 2),
    ...results.slice(0, 2),
    ...keys.slice(0, 2),
    ...syl.slice(0, 2),
  ].slice(0, 10);

  return { items, total };
}

function SearchSuggestions({
  query,
  matches,
  recentSearches,
  activeIdx,
  onPickItem,
  onPickPopular,
  onClearRecent,
  onSubmitAll,
}) {
  const hasQuery = Boolean(String(query || '').trim());

  return (
    <div
      className="pja-search-drop"
      role="listbox"
      aria-label="Search suggestions"
    >
      {!hasQuery ? (
        <>
          {recentSearches && recentSearches.length > 0 && (
            <div className="pja-sd-recent-wrap">
              <div className="pja-sd-heading pja-sd-heading-row">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={13} aria-hidden="true" />
                  Recent Searches
                </span>
                <button
                  type="button"
                  className="pja-sd-clear-recent"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={onClearRecent}
                >
                  Clear
                </button>
              </div>
              <div className="pja-sd-chips">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    className="pja-sd-chip pja-sd-chip-recent"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onPickPopular(term)}
                  >
                    <Clock size={11} aria-hidden="true" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pja-sd-popular-wrap">
            <div className="pja-sd-heading">
              <Sparkles size={13} aria-hidden="true" />
              <span>Trending Searches</span>
            </div>
            <div className="pja-sd-chips">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="pja-sd-chip"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onPickPopular(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : matches.items.length === 0 ? (
        <div className="pja-sd-empty">
          No instant matches for <strong>&ldquo;{query}&rdquo;</strong>. Try{' '}
          <span>SSC</span>, <span>Railway</span>, <span>Banking</span>, or{' '}
          <span>10th Pass</span>.
        </div>
      ) : (
        <>
          <div className="pja-sd-heading pja-sd-heading-row">
            <span>Instant Results</span>
            <span className="pja-sd-count">{matches.total} found</span>
          </div>
          <div className="pja-sd-list">
            {matches.items.map((item, idx) => (
              <button
                key={item.key}
                type="button"
                role="option"
                aria-selected={idx === activeIdx}
                className={`pja-sd-item ${idx === activeIdx ? 'is-active' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onPickItem(item)}
              >
                <span className={`pja-sd-badge pja-sd-badge-${item.type}`}>
                  {item.badge}
                </span>
                <span className="pja-sd-copy">
                  <span className="pja-sd-title">{item.title}</span>
                  {item.meta && <span className="pja-sd-meta">{item.meta}</span>}
                </span>
                <ArrowRight size={14} className="pja-sd-arrow" aria-hidden="true" />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="pja-sd-footer"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSubmitAll}
          >
            <span>
              View all results for <strong>&ldquo;{query.trim()}&rdquo;</strong>
            </span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}

export default function Navbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onBrandClick,
  onLoginClick,
  loginHighlight,
  currentUser,
  onChangePassword,
  onLogout,
  searchInputRef,
  searchData,
  onOpenJob,
  onOpenPortalItem,
}) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [recentSearches, setRecentSearches] = useState(() => readRecentSearches());
  const [listening, setListening] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileSearchInputRef = useRef(null);
  const desktopSearchRef = useRef(null);
  const mobileSearchWrapRef = useRef(null);
  const recognitionRef = useRef(null);
  const menuRef = useRef(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleVoiceSearch = () => {
    if (!speechSupported) return;
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }
    try {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SR();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript.trim()) {
          onSearchChange(transcript.trim());
          setSearchOpen(true);
          setRecentSearches(saveRecentSearch(transcript.trim()));
        }
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleClearRecent = () => {
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
    setRecentSearches([]);
  };

  const matches = useMemo(
    () => buildSearchMatches(searchQuery, searchData),
    [searchQuery, searchData]
  );

  useEffect(() => {
    setActiveIdx(-1);
  }, [searchQuery]);

  useEffect(() => {
    if (mobileSearchOpen && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  // Global "/" or Ctrl/Cmd+K shortcut to jump straight to search
  useEffect(() => {
    const onGlobalKey = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      const isEditable =
        tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef?.current?.focus();
        setSearchOpen(true);
      } else if (e.key === '/' && !isEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInputRef?.current?.focus();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onGlobalKey);
    return () => document.removeEventListener('keydown', onGlobalKey);
  }, [searchInputRef]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const handleOutside = (e) => {
      const inDesktop = desktopSearchRef.current?.contains(e.target);
      const inMobile = mobileSearchWrapRef.current?.contains(e.target);
      if (!inDesktop && !inMobile) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handlePointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentUser?.email]);

  const handlePickItem = (item) => {
    if (searchQuery.trim()) {
      setRecentSearches(saveRecentSearch(searchQuery.trim()));
    }
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setActiveIdx(-1);
    onSearchChange('');
    if (item.type === 'job') {
      onOpenJob?.(item.record);
    } else {
      onOpenPortalItem?.(item.sectionName, item.record);
    }
  };

  const handlePickPopular = (term) => {
    setRecentSearches(saveRecentSearch(term));
    onSearchChange(term);
    setActiveIdx(-1);
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    } else {
      searchInputRef?.current?.focus();
    }
  };

  const handleSubmitAll = (e) => {
    if (searchQuery.trim()) {
      setRecentSearches(saveRecentSearch(searchQuery.trim()));
    }
    setSearchOpen(false);
    setActiveIdx(-1);
    if (e && e.preventDefault) {
      onSearchSubmit(e);
    } else {
      onSearchSubmit({ preventDefault: () => {} });
    }
    setMobileSearchOpen(false);
  };

  const handleSearchKeyDown = (e, isMobile = false) => {
    if (e.key === 'Escape') {
      setSearchOpen(false);
      setActiveIdx(-1);
      if (isMobile) setMobileSearchOpen(false);
      else searchInputRef?.current?.blur();
      return;
    }
    if (!searchOpen || matches.items.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % matches.items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev <= 0 ? matches.items.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIdx >= 0 && matches.items[activeIdx]) {
      e.preventDefault();
      handlePickItem(matches.items[activeIdx]);
    }
  };

  const userInitial = (currentUser?.name || currentUser?.email || 'U')
    .trim()
    .slice(0, 1)
    .toUpperCase();

  return (
    <div className="w-full bg-gradient-to-r from-[#0b1224] via-[#101d3b] to-[#0f172a] text-on-brand-slate border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-5 lg:px-6 h-[54px] sm:h-[52px] flex items-center justify-between gap-2.5 sm:gap-6 flex-nowrap">
        {mobileSearchOpen ? (
          <div ref={mobileSearchWrapRef} className="sm:hidden flex-1 relative min-w-0">
            <form
              role="search"
              onSubmit={handleSubmitAll}
              className="flex items-center gap-2 min-w-0"
            >
              <div className="search-orbit pja-mobile-search-orbit flex-1 min-w-0">
                <div className="pja-search-box pja-search-box-mobile">
                  <span className="pja-search-icon-chip" style={{ width: 26, height: 26 }} aria-hidden="true">
                    <Search className="pja-search-icon" size={14} strokeWidth={2.4} />
                  </span>
                  <input
                    ref={mobileSearchInputRef}
                    type="search"
                    value={searchQuery}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      onSearchChange(e.target.value);
                      setSearchOpen(true);
                    }}
                    onKeyDown={(e) => handleSearchKeyDown(e, true)}
                    placeholder="Search jobs, results, admit cards..."
                    aria-label="Search PrimeJobAlert"
                    className="pja-search-input-mobile"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="pja-search-action-icon"
                      aria-label="Clear search"
                      onClick={() => {
                        onSearchChange('');
                        mobileSearchInputRef.current?.focus();
                      }}
                    >
                      <X size={14} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  )}
                  {speechSupported && (
                    <button
                      type="button"
                      className={`pja-search-action-icon pja-search-mic ${listening ? 'is-listening' : ''}`}
                      aria-label={listening ? 'Stop voice search' : 'Voice search'}
                      title={listening ? 'Listening...' : 'Voice search'}
                      onClick={handleVoiceSearch}
                    >
                      <Mic size={14} strokeWidth={2.2} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="pja-search-btn pja-search-btn-mobile"
                  >
                    Go
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileSearchOpen(false);
                  setSearchOpen(false);
                }}
                aria-label="Close search"
                className="w-8.5 h-8.5 shrink-0 inline-flex items-center justify-center rounded-md bg-light-inverse-surface border border-light-outline/60 text-light-inverse-on-surface hover:text-on-brand-slate cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </form>

            {searchOpen && (
              <SearchSuggestions
                query={searchQuery}
                matches={matches}
                recentSearches={recentSearches}
                activeIdx={activeIdx}
                onPickItem={handlePickItem}
                onPickPopular={handlePickPopular}
                onClearRecent={handleClearRecent}
                onSubmitAll={handleSubmitAll}
              />
            )}
          </div>
        ) : (
          <a
            href="#home"
            onClick={onBrandClick}
            className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
          >
            <BrandLogo compactMobile />
          </a>
        )}

        <form
          ref={desktopSearchRef}
          id="nav-search-form"
          className="flex-1 max-w-xl hidden sm:block relative"
          role="search"
          onSubmit={handleSubmitAll}
        >
          <div className={`search-orbit w-full ${searchOpen ? 'is-focused' : ''}`}>
            <div className="pja-search-box">
              <span className="pja-search-icon-chip" aria-hidden="true">
                <Search className="pja-search-icon" size={16} strokeWidth={2.4} />
              </span>
              <input
                ref={searchInputRef}
                id="nav-search-input"
                type="search"
                autoComplete="off"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setSearchOpen(true);
                }}
                onKeyDown={(e) => handleSearchKeyDown(e, false)}
                placeholder={listening ? 'Listening... speak your search' : 'Search jobs, exams, results, admit cards...'}
                aria-label="Search PrimeJobAlert"
                aria-expanded={searchOpen}
                aria-autocomplete="list"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="pja-search-action-icon"
                  aria-label="Clear search"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onSearchChange('');
                    searchInputRef?.current?.focus();
                  }}
                >
                  <X size={15} strokeWidth={2.4} aria-hidden="true" />
                </button>
              )}
              {speechSupported && (
                <button
                  type="button"
                  className={`pja-search-action-icon pja-search-mic ${listening ? 'is-listening' : ''}`}
                  aria-label={listening ? 'Stop voice search' : 'Voice search'}
                  title={listening ? 'Listening...' : 'Search by voice'}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleVoiceSearch}
                >
                  <Mic size={16} strokeWidth={2.2} aria-hidden="true" />
                </button>
              )}
              <button type="submit" className="pja-search-btn">
                <Search size={14} strokeWidth={2.5} aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>
          </div>

          {searchOpen && (
            <SearchSuggestions
              query={searchQuery}
              matches={matches}
              recentSearches={recentSearches}
              activeIdx={activeIdx}
              onPickItem={handlePickItem}
              onPickPopular={handlePickPopular}
              onClearRecent={handleClearRecent}
              onSubmitAll={handleSubmitAll}
            />
          )}
        </form>

        <div className={`items-center gap-2 sm:gap-0 shrink-0 ${mobileSearchOpen ? 'hidden sm:flex' : 'flex'}`}>
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen(true);
              setSearchOpen(true);
            }}
            aria-label="Open search"
            className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 border border-white/15 text-on-brand-slate hover:bg-white/15 hover:border-sky-300/60 transition-colors cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </button>

          {currentUser ? (
            <div ref={menuRef} className="relative shrink-0">
              <button
                id="profile-menu-btn"
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                title={currentUser.name || currentUser.email}
                aria-label="Open account menu"
                className={`inline-flex items-center justify-center w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#2563eb] via-[#4f46e5] to-[#06b6d4] text-white font-headline text-[13px] font-extrabold ring-2 transition-all cursor-pointer shrink-0 shadow-[0_2px_10px_rgba(37,99,235,0.4)] hover:brightness-110 ${
                  menuOpen ? 'ring-[#38bdf8]' : 'ring-white/30 hover:ring-white/60'
                }`}
              >
                {userInitial}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Account Menu"
                  className="auth-panel-motion absolute right-0 mt-2 w-60 rounded-xl bg-white border border-slate-200/90 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.22),0_4px_12px_-4px_rgba(15,23,42,0.08)] overflow-hidden z-50 text-slate-900"
                >
                  <div className="px-3.5 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1e3a70] to-[#2563eb] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {userInitial}
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-[13px] font-bold text-slate-900 truncate">
                        {currentUser.name || currentUser.email.split('@')[0]}
                      </span>
                      <span className="font-body text-[11px] text-slate-500 truncate">
                        {currentUser.email}
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 flex flex-col gap-0.5">
                    {onChangePassword && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onChangePassword();
                        }}
                        className="w-full h-9 px-2.5 rounded-lg text-left font-label text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#004ac6] inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Change Password</span>
                      </button>
                    )}
                  </div>

                  <div className="p-1.5 border-t border-slate-200/80">
                    <button
                      id="logout-btn"
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout?.();
                      }}
                      className="w-full h-9 px-2.5 rounded-lg text-left font-label text-xs font-semibold text-light-error hover:bg-red-50 inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              id="login-btn"
              type="button"
              onClick={onLoginClick}
              aria-label="Login"
              title="Login"
              className={`inline-flex items-center justify-center gap-1.5 w-8.5 h-8.5 sm:w-auto sm:px-3.5 rounded-md bg-light-surface-container-lowest text-brand-slate hover:bg-light-surface-container-low font-label text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                loginHighlight ? 'ring-2 ring-light-primary' : ''
              }`}
            >
              <LogIn
                className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-light-primary"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Login</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
