import React from 'react';
import {
  BadgeCheck,
  Briefcase,
  CalendarClock,
  IdCard,
  KeyRound,
  Newspaper,
} from 'lucide-react';
import './QuickAccess.css';

const QUICK_ITEMS = [
  { id: 'jobs', label: 'Latest Jobs', Icon: Briefcase, target: 'Latest Jobs' },
  { id: 'results', label: 'Results', Icon: BadgeCheck, target: 'Results' },
  { id: 'admit', label: 'Admit Cards', Icon: IdCard, target: 'Admit Card' },
  { id: 'keys', label: 'Answer Keys', Icon: KeyRound, target: 'Answer Key' },
  { id: 'upcoming', label: 'Upcoming Jobs', Icon: CalendarClock, sectionId: 'upcoming-jobs-sec' },
  { id: 'news', label: 'Employment News', Icon: Newspaper, sectionId: 'employment-news-sec' },
];

export default function QuickAccess({ onNavigate }) {
  const handleClick = (item) => {
    if (item.sectionId) {
      document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate(item.target, { filterId: 'all', clearSearch: true });
    }
  };

  return (
    <section aria-label="Quick Access">
      <div className="abc-qa-grid">
        {QUICK_ITEMS.map(({ id, label, Icon, ...rest }) => (
          <button
            key={id}
            type="button"
            className="abc-qa-card"
            onClick={() => handleClick({ id, label, ...rest })}
          >
            <span className="abc-qa-icon" aria-hidden="true">
              <Icon size={20} strokeWidth={2.1} />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
