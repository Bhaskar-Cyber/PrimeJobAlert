import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, MapPin, Search } from 'lucide-react';
import { INDIA_STATES } from '../data/portalData.js';

function StatesDropdown({ selectedState, onStateSelect }) {
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const wrapRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => searchRef.current?.focus(), 20);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  const activeLabel =
    selectedState === 'all'
      ? 'States'
      : INDIA_STATES.find((st) => st.id === selectedState)?.label || 'States';

  const q = filterText.trim().toLowerCase();
  const visibleStates = q
    ? INDIA_STATES.filter((st) => st.label.toLowerCase().includes(q))
    : INDIA_STATES;

  return (
    <div ref={wrapRef} className="pja-states-wrap">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setFilterText('');
        }}
        className={`pja-states-btn ${selectedState !== 'all' ? 'is-selected' : ''} ${open ? 'is-open' : ''}`}
      >
        <MapPin size={14} strokeWidth={2.4} aria-hidden="true" />
        <span className="pja-states-btn-label">{activeLabel}</span>
        <ChevronDown
          size={14}
          strokeWidth={2.5}
          className={`pja-states-chevron ${open ? 'is-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div role="listbox" aria-label="Select state" className="pja-states-menu">
          <div className="pja-states-menu-head">
            <MapPin size={13} aria-hidden="true" />
            <span>Filter by State / UT</span>
          </div>
          <div className="pja-states-search-box">
            <Search size={13} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search state..."
              aria-label="Search state"
            />
          </div>
          <div className="pja-states-grid">
            {visibleStates.map((st) => {
              const isAct = selectedState === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="option"
                  aria-selected={isAct}
                  className={`pja-states-opt ${isAct ? 'active' : ''}`}
                  onClick={() => {
                    onStateSelect(st.id);
                    setOpen(false);
                    setFilterText('');
                  }}
                >
                  <span>{st.label}</span>
                  {isAct && <Check size={13} strokeWidth={2.8} aria-hidden="true" />}
                </button>
              );
            })}
            {visibleStates.length === 0 && (
              <div className="pja-states-empty">No matching state found.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ScrollableNavRow({
  children,
  className,
  fadeFromClass,
  fadeRightFromClass,
  ariaLabel,
  dark = false,
}) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();

    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(el);
    }

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      observer?.disconnect();
    };
  }, [updateScrollState, children]);

  const scrollByAmount = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(180, Math.floor(el.clientWidth * 0.65));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  const buttonClass = dark
    ? 'hidden lg:inline-flex shrink-0 w-7 h-7 rounded-full bg-white/12 border border-white/20 text-white hover:bg-white/24 items-center justify-center transition-colors cursor-pointer'
    : 'hidden lg:inline-flex shrink-0 w-6.5 h-6.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-[#004ac6] hover:border-[#004ac6]/50 items-center justify-center transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.06)] cursor-pointer';

  return (
    <div className="flex-1 min-w-0 flex items-center gap-1.5 h-full">
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByAmount(-1)}
          aria-label={`Scroll ${ariaLabel} left`}
          className={buttonClass}
        >
          <ChevronLeft className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}

      <div className="relative flex-1 min-w-0 h-full flex items-center">
        {canScrollLeft && (
          <div
            aria-hidden="true"
            className={`lg:hidden pointer-events-none absolute left-0 top-0 bottom-0 w-6 z-10 bg-gradient-to-r ${fadeFromClass} to-transparent`}
          />
        )}

        <div
          ref={scrollRef}
          className={`w-full flex items-center flex-nowrap overflow-x-auto no-scrollbar scroll-smooth snap-x ${className}`}
        >
          {children}
        </div>

        {canScrollRight && (
          <div
            aria-hidden="true"
            className={`lg:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-l ${
              fadeRightFromClass || fadeFromClass
            } to-transparent`}
          />
        )}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByAmount(1)}
          aria-label={`Scroll ${ariaLabel} right`}
          className={buttonClass}
        >
          <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function CategoryNav({
  items,
  activeNav,
  onNavClick,
  subNavItems,
  activeSubFilter,
  onSubFilterSelect,
  subNavLabel,
  selectedState = 'all',
  onStateSelect,
}) {
  return (
    <div className="w-full">
      {/* Main Category Navigation Bar */}
      <nav
        aria-label="Primary Categories"
        className="w-full bg-gradient-to-r from-[#1e2d52] via-[#243b6b] to-[#1e3a70] border-b border-[#162240]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
      >
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 h-10 flex items-center">
          <ScrollableNavRow
            dark
            fadeFromClass="from-[#1e2d52]"
            fadeRightFromClass="from-[#1e3a70]"
            ariaLabel="main menu"
            className="h-full"
          >
            <ul id="secondary-nav" className="flex items-center gap-1 sm:gap-1.5 h-full flex-nowrap pr-2 lg:pr-0">
              {items.map((item) => {
                const isActive = activeNav === item.name;
                return (
                  <li key={item.name} className="shrink-0 h-full flex items-center snap-start">
                    <a
                      href={item.href}
                      data-nav={item.name}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(e) => onNavClick(e, item.name)}
                      className={`nav-link relative inline-flex items-center gap-1.5 h-7.5 px-3 sm:px-3.5 rounded-md whitespace-nowrap shrink-0 font-label text-[12px] sm:text-[12.5px] tracking-[0.005em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                        isActive
                          ? 'font-bold text-[#0b2a66] bg-white border-b-[3px] border-[#38bdf8] shadow-[0_2px_6px_rgba(15,23,42,0.22)]'
                          : 'font-semibold text-white/90 hover:text-white hover:bg-white/14'
                      }`}
                    >
                      <span>{item.name}</span>
                      {item.updated && (
                        <span
                          role="status"
                          aria-label="Updated"
                          className="relative flex h-1.5 w-1.5 shrink-0"
                        >
                          <span
                            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping motion-reduce:animate-none ${
                              isActive ? 'bg-emerald-600' : 'bg-emerald-300'
                            }`}
                          />
                          <span
                            className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                              isActive ? 'bg-emerald-600' : 'bg-emerald-300'
                            }`}
                          />
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </ScrollableNavRow>
        </div>
      </nav>

      {/* Next-Line Internal Sub-Nav Bar (shown on Latest Jobs, Admit Card, Results, Answer Key, Syllabus) */}
      {subNavItems && subNavItems.length > 0 && (
        <nav
          aria-label={subNavLabel || `${activeNav} Filters`}
          className="w-full bg-gradient-to-r from-[#0c4a6e] via-[#075985] to-[#0369a1] border-b border-[#082f49]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
        >
          <div className="max-w-[1440px] mx-auto px-2.5 sm:px-5 lg:px-6 h-10 flex items-center gap-2">
            <ScrollableNavRow
              dark
              fadeFromClass="from-[#0c4a6e]"
              fadeRightFromClass="from-[#056091]"
              ariaLabel="categories"
              className="gap-1.5 h-full py-1 pr-3 lg:pr-0"
            >
              {subNavItems.map((chip) => {
                const isSelected = activeSubFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSubFilterSelect(chip.id)}
                    className={`snap-start px-2.5 sm:px-3 py-1 rounded-md font-label text-[11.5px] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 border ${
                      isSelected
                        ? 'bg-white text-[#0c4a6e] border-white border-b-[3px] border-b-[#fbbf24] font-bold shadow-[0_2px_6px_rgba(15,23,42,0.22)]'
                        : 'bg-white/10 border-white/18 text-white/92 font-semibold hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </ScrollableNavRow>

            {onStateSelect && (
              <div className="shrink-0 flex items-center pl-2 sm:pl-2.5 border-l border-white/20">
                <StatesDropdown selectedState={selectedState} onStateSelect={onStateSelect} />
              </div>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
