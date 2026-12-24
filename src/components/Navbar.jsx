import React, { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Search,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';

export default function Navbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onBrandClick,
  onLoginClick,
  loginHighlight,
  currentUser,
  onAccountClick,
  onSavedItemsClick,
  onChangePassword,
  onLogout,
  searchInputRef,
}) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileSearchInputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (mobileSearchOpen && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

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

  const handleMobileSearchSubmit = (e) => {
    onSearchSubmit(e);
    setMobileSearchOpen(false);
  };

  const userInitial = (currentUser?.name || currentUser?.email || 'U')
    .trim()
    .slice(0, 1)
    .toUpperCase();

  return (
    <div className="w-full bg-gradient-to-r from-[#0b1224] via-[#101d3b] to-[#0f172a] text-on-brand-slate border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-5 lg:px-6 h-[54px] sm:h-[52px] flex items-center justify-between gap-2.5 sm:gap-6 flex-nowrap">
        {mobileSearchOpen ? (
          <form
            role="search"
            onSubmit={handleMobileSearchSubmit}
            className="sm:hidden flex-1 flex items-center gap-2 min-w-0"
          >
            <div className="search-orbit flex-1 min-w-0">
              <div className="relative flex items-center rounded-[6.5px] bg-[#142240]">
                <Search
                  className="w-3.5 h-3.5 absolute left-3 text-light-inverse-on-surface/80 pointer-events-none"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setMobileSearchOpen(false);
                  }}
                  placeholder="Search jobs, admit cards, results..."
                  aria-label="Search Prime Job Alert.com"
                  className="w-full h-8.5 pl-9 pr-14 rounded-[6.5px] bg-transparent text-[13px] text-light-inverse-on-surface placeholder:text-light-outline-variant focus:outline-none"
                />
                <button
                  type="submit"
                  className="absolute right-1 h-6.5 px-2.5 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary-container font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Go
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileSearchOpen(false)}
              aria-label="Close search"
              className="w-8.5 h-8.5 shrink-0 inline-flex items-center justify-center rounded-md bg-light-inverse-surface border border-light-outline/60 text-light-inverse-on-surface hover:text-on-brand-slate cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <a
            href="#home"
            onClick={onBrandClick}
            className="pja-logo-orbit flex items-center min-w-0 shrink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <span className="pja-logo-orbit-inner">
              <BrandLogo compactMobile />
            </span>
          </a>
        )}

        <form
          id="nav-search-form"
          className="flex-1 max-w-xl hidden sm:block"
          role="search"
          onSubmit={onSearchSubmit}
        >
          <div className="search-orbit w-full shadow-[0_2px_12px_rgba(56,189,248,0.14)]">
            <div className="pja-search-box relative flex items-center rounded-[6.5px] bg-[#142240] overflow-hidden">
              {/* Subtle animated children playing scene inside search bar */}
              <svg
                className="pja-kids-scene"
                viewBox="0 0 380 42"
                fill="none"
                aria-hidden="true"
              >
                {/* Child 1 running/kicking */}
                <g className="pja-kid-1" stroke="rgba(125,211,252,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="40" cy="14" r="3.6" fill="rgba(125,211,252,0.35)" />
                  <path d="M40 18 L40 28 M40 21 L33 25 M40 21 L47 24 M40 28 L34 36 M40 28 L47 35" />
                </g>
                {/* Bouncing ball */}
                <circle className="pja-ball" cx="72" cy="32" r="3.4" fill="rgba(253,224,71,0.65)" />
                {/* Child 2 jumping with arms up */}
                <g className="pja-kid-2" stroke="rgba(167,243,208,0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="106" cy="14" r="3.6" fill="rgba(167,243,208,0.35)" />
                  <path d="M106 18 L106 28 M106 20 L99 15 M106 20 L113 15 M106 28 L100 35 M106 28 L112 35" />
                </g>
              </svg>

              <Search
                className="w-4 h-4 absolute left-3 z-10 text-light-inverse-on-surface/85 pointer-events-none"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="nav-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search latest jobs, admit cards, results, syllabus..."
                aria-label="Search Prime Job Alert.com"
                className="relative z-10 w-full h-10 pl-9 pr-20 rounded-[6.5px] bg-transparent text-[14px] text-light-inverse-on-surface placeholder:text-light-outline-variant focus:outline-none"
              />
              <button
                type="submit"
                className="relative z-10 mr-1 h-7.5 px-3.5 rounded bg-light-primary-container hover:bg-light-primary text-light-on-primary-container font-label text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </div>
          </div>
        </form>

        <div className={`items-center gap-2 sm:gap-0 shrink-0 ${mobileSearchOpen ? 'hidden sm:flex' : 'flex'}`}>
          <button
            type="button"
            onClick={() => setMobileSearchOpen(true)}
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
