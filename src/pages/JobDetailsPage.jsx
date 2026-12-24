import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  Clock,
  ExternalLink,
  FileCheck2,
  FolderOpen,
  Globe,
  GraduationCap,
  HelpCircle,
  Info,
  Link2,
  ListChecks,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import AboutAuthor from '../components/AboutAuthor.jsx';
import SocialLinks from '../components/SocialLinks.jsx';
import { getJobDetails } from '../data/jobDetailsData.js';
import { formatJobPostedTime } from '../data/portalData.js';
import '../styles/jobDetailsFja.css';

function SectionCard({ id, ariaLabel, Icon, title, children }) {
  return (
    <section
      id={id}
      aria-label={ariaLabel || title}
      className="card-motion scroll-mt-[120px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col gap-4"
    >
      <div className="flex items-center gap-2.5 border-b-2 border-light-primary/20 pb-2.5">
        {Icon && <Icon className="w-5 h-5 text-light-primary shrink-0" strokeWidth={2.2} aria-hidden="true" />}
        <h2 className="font-title text-[19px] sm:text-[21px] leading-[26px] sm:leading-[28px] font-extrabold text-light-on-surface">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function getValueColorClass(highlight) {
  if (highlight === 'primary') return 'text-light-primary font-semibold';
  if (highlight === 'success') return 'text-success font-semibold';
  if (highlight === 'tertiary') return 'text-light-tertiary font-semibold';
  return 'text-light-on-surface font-medium';
}

export default function JobDetailsPage({
  job,
  allJobs = [],
  onBack,
  onNavigateHome,
  onOpenJob,
  onSelectCategory,
}) {
  const details = getJobDetails(job, allJobs);

  const [eligEdu, setEligEdu] = useState('degree');
  const [eligAge, setEligAge] = useState('24');
  const [eligCat, setEligCat] = useState('grad');
  const [eligResult, setEligResult] = useState({
    tone: 'success',
    text: 'Basic criteria appear to match. Verify the official notification and post-specific conditions.',
  });

  useEffect(() => {
    if (details?.checkerConfig) {
      setEligCat('grad');
      setEligEdu('degree');
      setEligAge('24');
      setEligResult({
        tone: 'success',
        text: 'Basic criteria appear to match. Verify the official notification and post-specific conditions.',
      });
    }
  }, [job?.id]);

  useEffect(() => {
    if (!job || !details) return undefined;
    const scriptId = 'jobposting-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const parsedPosted = job.postedAt || job.created_at;
    const postedDate = parsedPosted && !Number.isNaN(Date.parse(parsedPosted))
      ? new Date(parsedPosted).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    const parsedClose = job.lastDate && !Number.isNaN(Date.parse(job.lastDate))
      ? new Date(job.lastDate).toISOString().slice(0, 10)
      : undefined;

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: job.title,
      description: job.summary || details.subtitle || job.title,
      datePosted: postedDate,
      ...(parsedClose ? { validThrough: parsedClose } : {}),
      hiringOrganization: {
        '@type': 'Organization',
        name: job.organization || 'Government Recruitment Board',
        sameAs: job.officialUrl || 'https://primejobalert.com/',
      },
      jobLocationType: 'TELECOMMUTE',
      applicantLocationRequirements: {
        '@type': 'Country',
        name: 'India',
      },
      ...(job.officialUrl ? { url: job.officialUrl } : {}),
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema).replace(/</g, '\\u003c');
    document.head.appendChild(script);

    const prevTitle = document.title;
    document.title = `${job.title} — Prime Job Alert.com`;

    return () => {
      document.title = prevTitle;
      const node = document.getElementById(scriptId);
      if (node) node.remove();
    };
  }, [job, details]);

  if (!job || !details) return null;

  const handleCheckEligibility = (e) => {
    e.preventDefault();
    const age = parseInt(eligAge, 10);
    const cfg = details.checkerConfig || {
      minEduUG: '12th',
      minAgeUG: 18,
      maxAgeUG: 30,
      minAgeGrad: 18,
      maxAgeGrad: 33,
      hasUGOption: true,
    };

    if (cfg.minEduUG === '12th' && eligEdu === '10th') {
      setEligResult({
        tone: 'error',
        text: 'Minimum 12th Pass (Undergraduate) or Bachelor’s Degree (Graduate) is required.',
      });
      return;
    }
    if (cfg.minEduUG === 'degree' && (eligEdu === '10th' || eligEdu === '12th')) {
      setEligResult({
        tone: 'error',
        text: 'A Bachelor’s Degree is required for this recruitment.',
      });
      return;
    }
    if (eligCat === 'grad' && (eligEdu === '10th' || eligEdu === '12th')) {
      setEligResult({
        tone: 'error',
        text: 'Graduate posts require a Bachelor’s Degree. You may select Undergraduate posts.',
      });
      return;
    }
    const minAge = eligCat === 'ug' ? cfg.minAgeUG : cfg.minAgeGrad;
    const maxAge = eligCat === 'ug' ? cfg.maxAgeUG : cfg.maxAgeGrad;
    if (!Number.isFinite(age) || age < minAge || age > maxAge) {
      setEligResult({
        tone: 'tertiary',
        text: `Age falls outside standard range (${minAge}–${maxAge} Years) unless category relaxation applies.`,
      });
      return;
    }

    setEligResult({
      tone: 'success',
      text: 'Basic criteria appear to match. Verify the official notification and post-specific conditions.',
    });
  };

  return (
    <main
      id="job-details"
      className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-5 sm:gap-6"
    >
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 font-body text-xs text-light-on-surface-variant flex-wrap"
      >
        <button
          type="button"
          onClick={onNavigateHome || onBack}
          className="hover:text-light-primary transition-colors cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-light-outline shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={onBack}
          className="hover:text-light-primary transition-colors cursor-pointer"
        >
          Latest Jobs
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-light-outline shrink-0" aria-hidden="true" />
        <span className="text-light-on-surface font-medium truncate max-w-[320px] sm:max-w-none">
          {job.title}
        </span>
      </nav>

      {/* Hero Header Card */}
      <section
        aria-label="Recruitment Summary"
        className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] p-5 sm:p-6 flex flex-col gap-2"
      >
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-[26px] sm:text-[34px] leading-[34px] sm:leading-[42px] font-extrabold tracking-tight text-light-on-surface text-balance">
            {details.heroTitle}
          </h1>
        </div>
        {formatJobPostedTime(job, { includeYear: true }) && (
          <span className="inline-flex items-center gap-1.5 font-body text-xs text-light-on-surface-variant tabular-nums">
            <Clock className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
            Posted: {formatJobPostedTime(job, { includeYear: true })}
          </span>
        )}
      </section>

      {/* 1. Recruitment Overview */}
      <SectionCard id="sec-01" Icon={Info} title="1. Recruitment Overview">
        <div className="flex flex-col gap-2.5">
          {details.overviewParagraphs.map((para, idx) => (
            <p key={idx} className="font-body text-sm text-light-on-surface-variant leading-relaxed">
              {para}
            </p>
          ))}
        </div>

        <h3 className="font-title text-[15px] font-semibold text-light-on-surface pt-1">
          Recruitment Highlights
        </h3>
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface w-2/5">
                  Particulars
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.highlights.map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 px-3.5 text-light-on-surface-variant">{row.label}</td>
                  <td className={`py-2.5 px-3.5 tabular-nums ${getValueColorClass(row.highlight)}`}>
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 2. Important Dates */}
      <SectionCard id="sec-02" Icon={CalendarDays} title="2. Important Dates">
        <p className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase tracking-wide">
          Recruitment Timeline
        </p>
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Event / Milestone
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide text-right">
                  Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.importantDates.map((row) => (
                <tr key={row.label} className="even:bg-slate-50/70">
                  <td className="py-2.5 px-3.5 text-light-on-surface-variant">{row.label}</td>
                  <td className={`py-2.5 px-3.5 text-right tabular-nums ${getValueColorClass(row.highlight)}`}>
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 3. Vacancy Details */}
      <SectionCard id="sec-03" Icon={Users} title="3. Vacancy Details">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Post Name
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                  Vacancies
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.vacanciesList.map((row) => (
                <tr key={row.name}>
                  <td className="py-2.5 px-3.5 text-light-on-surface">{row.name}</td>
                  <td className="py-2.5 px-3.5 text-right font-medium tabular-nums">
                    {row.count.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
              <tr className="bg-light-surface-container-low">
                <td className="py-2.5 px-3.5 font-title text-[15px] font-bold text-light-on-surface">
                  Total
                </td>
                <td className="py-2.5 px-3.5 text-right font-headline text-[15px] font-bold text-light-primary tabular-nums">
                  {details.vacancyTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </SectionCard>

      {/* 4. Eligibility Criteria */}
      <SectionCard id="sec-04" Icon={ShieldCheck} title="4. Eligibility Criteria">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-16">
                  S.No
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Eligibility Requirement
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.eligibilityCriteria.map((item, idx) => (
                <tr key={item} className="even:bg-slate-50/70">
                  <td className="py-2.5 px-3.5 font-label font-bold text-light-primary tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3.5 text-light-on-surface">
                    <span className="inline-flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" strokeWidth={2.2} aria-hidden="true" />
                      <span>{item}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 5. Educational Qualification */}
      <SectionCard id="sec-05" Icon={GraduationCap} title="5. Educational Qualification">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Post Category
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                  Qualification
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.qualifications.map((row) => (
                <tr key={row.post}>
                  <td className="py-2.5 px-3.5 text-light-on-surface">{row.post}</td>
                  <td
                    className={`py-2.5 px-3.5 text-right font-medium ${
                      row.highlight ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {row.qualification}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 6. Age Limit and Relaxation */}
      <SectionCard id="sec-06" Icon={BadgeCheck} title="6. Age Limit and Relaxation">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Category
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                  Age Limit
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.ageLimits.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5 px-3.5 text-light-on-surface">{row.category}</td>
                  <td className="py-2.5 px-3.5 text-right font-medium tabular-nums">
                    {row.range}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-2">
          <p className="font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
            Age Relaxation
          </p>
          <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
            <table className="w-full text-left border-collapse font-body text-sm">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-2/5">
                    Category
                  </th>
                  <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide text-right">
                    Relaxation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70">
                {details.ageRelaxation.map((item) => {
                  const colonIdx = item.indexOf(':');
                  const cat = colonIdx > 0 ? item.slice(0, colonIdx).trim() : item;
                  const val = colonIdx > 0 ? item.slice(colonIdx + 1).trim() : 'As per rules';
                  return (
                    <tr key={item} className="even:bg-slate-50/70">
                      <td className="py-2.5 px-3.5 text-light-on-surface font-medium">{cat}</td>
                      <td className="py-2.5 px-3.5 text-right text-light-primary font-semibold">{val}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>

      {/* 7. Application Fee */}
      <SectionCard id="sec-07" Icon={Wallet} title="7. Application Fee">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Category
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                  Fee
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.fees.map((row) => (
                <tr key={row.category}>
                  <td className="py-2.5 px-3.5 text-light-on-surface">{row.category}</td>
                  <td className={`py-2.5 px-3.5 text-right tabular-nums ${getValueColorClass(row.highlight)}`}>
                    {row.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="font-body text-xs text-light-on-surface-variant">{details.feeNote}</p>
      </SectionCard>

      {/* 8. Selection Process */}
      <SectionCard id="sec-08" Icon={ListChecks} title="8. Selection Process">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-2/5">
                  Stage
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.selectionProcess.map((item) => (
                <tr key={item.step} className="even:bg-slate-50/70">
                  <td
                    className={`py-2.5 px-3.5 font-semibold ${
                      item.final ? 'text-success' : 'text-light-on-surface'
                    }`}
                  >
                    {item.step}
                  </td>
                  <td className="py-2.5 px-3.5 text-light-on-surface-variant">
                    {item.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 9. Exam Pattern */}
      <SectionCard id="sec-09" Icon={ClipboardList} title="9. Exam Pattern">
        <div className="flex flex-col gap-5">
          {details.examPatterns.map((pattern) => (
            <div key={pattern.title} className="flex flex-col gap-2.5">
              <h3 className="font-title text-[15px] font-semibold text-light-on-surface">
                {pattern.title}
              </h3>
              <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
                <table className="w-full text-left border-collapse font-body text-sm">
                  <thead>
                    <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                      <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                        Subject
                      </th>
                      <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                        Questions
                      </th>
                      <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                        Marks
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/70">
                    {pattern.rows.map((r) => (
                      <tr key={r.subject}>
                        <td className="py-2.5 px-3.5">{r.subject}</td>
                        <td className="py-2.5 px-3.5 text-right tabular-nums">{r.questions}</td>
                        <td className="py-2.5 px-3.5 text-right tabular-nums">{r.marks}</td>
                      </tr>
                    ))}
                    <tr className="bg-light-surface-container-low font-semibold">
                      <td className="py-2.5 px-3.5">Total</td>
                      <td className="py-2.5 px-3.5 text-right tabular-nums">
                        {pattern.totalQuestions}
                      </td>
                      <td className="py-2.5 px-3.5 text-right tabular-nums">
                        {pattern.totalMarks}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="font-body text-xs text-light-on-surface-variant">{pattern.note}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 10. Syllabus */}
      <SectionCard id="sec-10" Icon={BookOpen} title="10. Syllabus">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-1/3">
                  Subject
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Key Topics
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.syllabus.map((block) => (
                <tr key={block.subject} className="even:bg-slate-50/70">
                  <td className="py-2.5 px-3.5 font-semibold text-light-on-surface align-top">
                    {block.subject}
                  </td>
                  <td className="py-2.5 px-3.5 text-light-on-surface-variant leading-relaxed">
                    {block.topics}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 11. Salary Details */}
      <SectionCard id="sec-11" Icon={Wallet} title="11. Salary Details">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Post
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Pay Level
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-right">
                  Initial Basic Pay
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.salaryRows.map((row) => (
                <tr key={row.post}>
                  <td className="py-2.5 px-3.5">{row.post}</td>
                  <td className="py-2.5 px-3.5">{row.payLevel}</td>
                  <td
                    className={`py-2.5 px-3.5 text-right tabular-nums ${
                      row.highlight ? 'font-semibold text-light-primary' : 'font-medium'
                    }`}
                  >
                    {row.basicPay}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="font-body text-xs text-light-on-surface-variant">{details.salaryNote}</p>
      </SectionCard>

      {/* 12. How to Apply Online */}
      <SectionCard id="sec-12" Icon={CheckSquare} title="12. How to Apply Online">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-20">
                  Step
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Instruction
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.howToApply.map((step, index) => (
                <tr key={index} className="even:bg-slate-50/70">
                  <td className="py-2.5 px-3.5 font-label font-bold text-light-primary tabular-nums whitespace-nowrap">
                    Step {index + 1}
                  </td>
                  <td className="py-2.5 px-3.5 text-light-on-surface-variant">{step}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* 13. Required Documents */}
      <SectionCard id="sec-13" Icon={FolderOpen} title="13. Required Documents">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-16">
                  S.No
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Document Name
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.documents.map((doc, idx) => (
                <tr key={doc} className="even:bg-slate-50/70">
                  <td className="py-2.5 px-3.5 font-label font-bold text-light-primary tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-2.5 px-3.5 text-light-on-surface">
                    <span className="inline-flex items-center gap-2">
                      <FileCheck2 className="w-4 h-4 text-light-primary shrink-0" strokeWidth={2} aria-hidden="true" />
                      <span>{doc}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Important Instructions & Safety Rules */}
      <section
        id="safety-instructions"
        aria-label="Important Instructions and Safety Rules"
        className="card-motion scroll-mt-[120px] rounded-xl bg-amber-50/75 border border-amber-200/90 shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-5 sm:p-6 flex flex-col gap-3.5"
      >
        <div className="flex items-center gap-2 border-b border-amber-200/80 pb-2.5">
          <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <h2 className="font-title text-[17px] sm:text-[18px] leading-[24px] font-bold text-amber-950">
            Important Instructions &amp; Safety Rules
          </h2>
        </div>
        <ul className="flex flex-col gap-2 font-body text-xs sm:text-sm text-amber-950/90 leading-relaxed">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Apply only on official websites:</strong> Always verify the URL ends with the official conducting body domain (such as <span className="font-semibold">.gov.in</span> or <span className="font-semibold">.nic.in</span>) before submitting personal details or paying fees.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Never share OTP, passwords, or bank PINs:</strong> Do not pay extra money to agents or respond to unofficial calls, WhatsApp messages, or emails claiming guaranteed selection.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Read the full official notification first:</strong> Double-check age limits, category relaxations, educational qualifications, post-wise vacancies, and exam centres before filling the form.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Keep scanned documents ready and accurate:</strong> Upload clear photographs, signatures, and required certificates in the exact format and file size mentioned in the official notice.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Submit early &amp; save your confirmation receipt:</strong> Avoid waiting until the last day due to server traffic, and safely store your Registration ID, password, and fee payment receipt until final joining.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Enter details matching your 10th certificate:</strong> Name, date of birth, and parents&apos; names must match your official ID proof and matriculation certificate to avoid disqualification during document verification.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Independent portal notice:</strong> Prime Job Alert.com provides recruitment summaries for candidate convenience only and is not affiliated with any government board or recruitment commission.
            </span>
          </li>
        </ul>
      </section>

      {/* 14. Frequently Asked Questions */}
      <SectionCard id="sec-14" Icon={HelpCircle} title="14. Frequently Asked Questions">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/80">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide w-2/5">
                  Question
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface uppercase tracking-wide">
                  Answer
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {details.faqs.map((faq) => (
                <tr key={faq.q} className="even:bg-slate-50/70">
                  <td className="py-2.5 px-3.5 font-semibold text-light-on-surface align-top">
                    {faq.q}
                  </td>
                  <td className="py-2.5 px-3.5 text-light-on-surface-variant leading-relaxed">
                    {faq.a}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Basic Eligibility Checker */}
      <SectionCard
        ariaLabel="Basic Eligibility Checker"
        Icon={CheckCircle2}
        title="Basic Eligibility Checker"
      >
        <p className="font-body text-xs text-light-on-surface-variant">
          Check your basic eligibility
        </p>
        <form onSubmit={handleCheckEligibility} className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label
              htmlFor="elig-edu"
              className="block font-label text-xs font-semibold text-light-on-surface mb-1"
            >
              Education
            </label>
            <select
              id="elig-edu"
              value={eligEdu}
              onChange={(e) => setEligEdu(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low/70 font-body text-xs text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            >
              <option value="10th">10th Pass</option>
              <option value="12th">12th Pass</option>
              <option value="degree">Degree</option>
              <option value="pg">Postgraduate</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="elig-age"
              className="block font-label text-xs font-semibold text-light-on-surface mb-1"
            >
              Age
            </label>
            <input
              id="elig-age"
              type="number"
              min="15"
              max="60"
              value={eligAge}
              onChange={(e) => setEligAge(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low/70 font-body text-xs text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </div>
          <div>
            <label
              htmlFor="elig-cat"
              className="block font-label text-xs font-semibold text-light-on-surface mb-1"
            >
              Post category
            </label>
            <select
              id="elig-cat"
              value={eligCat}
              onChange={(e) => setEligCat(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-light-outline-variant bg-light-surface-container-low/70 font-body text-xs text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            >
              {details.checkerConfig?.hasUGOption && (
                <option value="ug">Undergraduate</option>
              )}
              <option value="grad">Graduate</option>
            </select>
          </div>

          <div className="sm:col-span-3 flex flex-col gap-2">
            <button
              type="submit"
              className="self-start h-10 px-5 rounded-lg bg-light-primary hover:bg-light-primary-container text-white font-label text-xs font-semibold transition-colors cursor-pointer"
            >
              Check Eligibility
            </button>
            <p
              role="status"
              className={`font-body text-xs font-medium ${
                eligResult.tone === 'error'
                  ? 'text-light-error'
                  : eligResult.tone === 'tertiary'
                  ? 'text-light-tertiary'
                  : 'text-success'
              }`}
            >
              {eligResult.text}
            </p>
            <p className="font-body text-[11px] text-light-on-surface-variant">
              Basic checker only. Always verify official post-wise eligibility rules.
            </p>
          </div>
        </form>
      </SectionCard>

      {/* Stay Updated */}
      <section
        id="stay-updated"
        aria-label="Stay Updated with Government Job Notifications"
        className="card-motion rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/85 shadow-[0_1px_3px_rgba(15,23,42,0.06)] flex flex-col"
      >
        <div className="flex flex-col gap-0.5">
          <h2 className="font-title text-[17px] font-bold text-white">
            Stay Updated with Government Job Notifications
          </h2>
          <p className="font-body text-xs text-white/85">
            Get recruitment alerts, examination updates, admit cards, results, and official notifications from across India.
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <SocialLinks variant="card" shareTitle={job.title} />
        </div>
      </section>

      {/* Important Links */}
      <SectionCard id="important-links" ariaLabel="Important Links" Icon={Link2} title="Important Links">
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/70">
          <table className="w-full text-left border-collapse font-body text-sm">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface">
                  Description
                </th>
                <th className="py-2.5 px-3.5 font-label text-xs font-bold text-light-on-surface text-center">
                  Link
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/70">
              {(details.importantLinks || []).map((link, idx) => {
                const desc = String(link.description || '').toLowerCase();
                let colorCls = 'il-btn-website';
                if (desc.includes('short')) colorCls = 'il-btn-short';
                else if (desc.includes('notification') || desc.includes('notice') || desc.includes('advt') || desc.includes('pdf') && !desc.includes('syllabus')) colorCls = 'il-btn-notification';
                else if (desc.includes('apply') || desc.includes('registr')) colorCls = 'il-btn-apply';
                else if (desc.includes('syllabus') || desc.includes('pattern')) colorCls = 'il-btn-syllabus';
                else if (desc.includes('admit') || desc.includes('hall ticket')) colorCls = 'il-btn-admit';
                else if (desc.includes('result') || desc.includes('score')) colorCls = 'il-btn-result';
                else if (desc.includes('answer key') || desc.includes('key')) colorCls = 'il-btn-key';
                else if (desc.includes('website') || desc.includes('portal')) colorCls = 'il-btn-website';
                else {
                  const fallback = ['il-btn-apply', 'il-btn-notification', 'il-btn-syllabus', 'il-btn-website', 'il-btn-result', 'il-btn-short'];
                  colorCls = fallback[idx % fallback.length];
                }
                return (
                  <tr key={link.description}>
                    <td className="py-3 px-3.5 font-medium text-light-on-surface text-left">
                      {link.description}
                    </td>
                    <td className="py-3 px-3.5 text-center">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`il-btn ${colorCls}`}
                      >
                        <span className="truncate">{link.label}</span>
                        {link.icon === 'globe' ? (
                          <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* About the Author & Publisher */}
      <AboutAuthor embedded />

      {/* Final Verification Disclaimer */}
      {details.note && (
        <p
          role="note"
          className="font-body text-sm text-amber-950 bg-amber-50 border border-amber-300 border-l-4 border-l-amber-600 px-4 py-3 rounded-md"
        >
          {details.note}
        </p>
      )}
    </main>
  );
}
