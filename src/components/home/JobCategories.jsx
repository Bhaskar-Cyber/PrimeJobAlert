import React from 'react';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Cpu,
  Factory,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Landmark,
  Mail,
  Scale,
  Shield,
  Sprout,
  TrainFront,
  Trees,
  Users,
  Wrench,
} from 'lucide-react';
import './JobCategories.css';

const ALL_CATEGORIES = [
  { id: 'banking', label: 'Banking', Icon: Landmark },
  { id: 'ssc', label: 'SSC', Icon: Users },
  { id: 'upsc', label: 'UPSC', Icon: Building2 },
  { id: 'railways', label: 'Railways', Icon: TrainFront },
  { id: 'insurance', label: 'Insurance & PSU', Icon: Factory },
  { id: 'defence', label: 'Defence', Icon: Shield },
  { id: 'police', label: 'Police', Icon: BadgeCheck },
  { id: 'teaching', label: 'Teaching', Icon: GraduationCap },
  { id: 'state-govt', label: 'State Government', Icon: Building2 },
  { id: 'engineering', label: 'Engineering', Icon: Wrench },
  { id: 'it-computer', label: 'IT & Computer', Icon: Cpu },
  { id: 'postal', label: 'Postal', Icon: Mail },
  { id: 'medical', label: 'Medical', Icon: HeartPulse },
  { id: 'forest', label: 'Forest', Icon: Trees },
  { id: 'judiciary', label: 'Judiciary', Icon: Scale },
  { id: 'research', label: 'Research', Icon: FlaskConical },
  { id: 'agriculture', label: 'Agriculture', Icon: Sprout },
  { id: 'apprenticeship', label: 'Apprenticeship', Icon: Wrench },
  { id: 'other-jobs', label: 'Other Jobs', Icon: Briefcase },
];

export default function JobCategories({ onSelectCategory }) {
  return (
    <section className="abc-sec" aria-labelledby="cat-heading">
      <div className="abc-sec-head">
        <div className="abc-sec-title-group">
          <span className="abc-sec-accent" aria-hidden="true" />
          <h2 id="cat-heading" className="abc-sec-title">Job Categories</h2>
        </div>
      </div>

      <div className="abc-cat-grid">
        {ALL_CATEGORIES.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className="abc-cat-item"
            onClick={() => onSelectCategory(id)}
          >
            <span className="abc-cat-ico" aria-hidden="true">
              <Icon size={16} />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
