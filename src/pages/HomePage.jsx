import React, { useMemo, useState } from 'react';
import {
  ADMIT_CARDS_DATA,
  ANSWER_KEYS_DATA,
  JOBS_DATA,
  RESULTS_DATA,
} from '../data/portalData.js';
import JoinChannelBar from '../components/home/JoinChannelBar.jsx';
import LatestJobs from '../components/home/LatestJobs.jsx';
import ClosingSoonJobs from '../components/home/ClosingSoonJobs.jsx';
import StateJobNotifications from '../components/home/StateJobNotifications.jsx';
import LatestAdmitCards from '../components/home/LatestAdmitCards.jsx';
import AnswerKeys from '../components/home/AnswerKeys.jsx';
import LatestResults from '../components/home/LatestResults.jsx';
import UpcomingJobs from '../components/home/UpcomingJobs.jsx';
import JobCategories from '../components/home/JobCategories.jsx';
import StateWiseJobs from '../components/home/StateWiseJobs.jsx';
import QualificationJobs from '../components/home/QualificationJobs.jsx';
import CandidateTools from '../components/home/CandidateTools.jsx';
import ToolsQuickStrip from '../components/home/ToolsQuickStrip.jsx';
import OfficialPortals from '../components/home/OfficialPortals.jsx';
import DomainSafetyNotice from '../components/home/DomainSafetyNotice.jsx';
import JobAlertCard from '../components/JobAlertCard.jsx';
import SocialLinks from '../components/SocialLinks.jsx';
import '../components/home/homeShared.css';

export default function HomePage({
  searchQuery = '',
  onNavigate,
  onSelectState,
  selectedQualification = 'all',
  onSelectQualification,
  onOpenJob,
  onOpenPortalItem,
  jobsData,
  admitCardsData,
  resultsData,
  answerKeysData,
  currentUser = null,
  initialAlertProfile = null,
  onCreateAlertAccount,
  onOpenLogin,
  onSaveAlertProfile,
  onOpenDashboard,
}) {
  const [localFilterLabel, setLocalFilterLabel] = useState('');
  const [localSearch, setLocalSearch] = useState('');
  const effectiveQuery = (localSearch.trim() || String(searchQuery || '').trim()).toLowerCase();

  const hasBackendJobs = Array.isArray(jobsData) && jobsData.length > 0;
  const hasBackendAdmit = Array.isArray(admitCardsData) && admitCardsData.length > 0;
  const hasBackendResults = Array.isArray(resultsData) && resultsData.length > 0;
  const hasBackendKeys = Array.isArray(answerKeysData) && answerKeysData.length > 0;
  const usingFallback = !hasBackendJobs && !hasBackendAdmit && !hasBackendResults;

  const baseJobs = hasBackendJobs ? jobsData : JOBS_DATA;
  const baseAdmit = hasBackendAdmit ? admitCardsData : ADMIT_CARDS_DATA;
  const baseResults = hasBackendResults ? resultsData : RESULTS_DATA;
  const baseKeys = hasBackendKeys ? answerKeysData : ANSWER_KEYS_DATA;

  const filteredJobs = useMemo(() => {
    if (!effectiveQuery) return baseJobs;
    return baseJobs.filter((job) =>
      `${job.title || ''} ${job.organization || ''} ${job.qualification || ''} ${job.sector || ''} ${job.state || ''}`
        .toLowerCase()
        .includes(effectiveQuery)
    );
  }, [baseJobs, effectiveQuery]);

  const handleStateClick = (stateId) => {
    if (onSelectState) {
      onSelectState(stateId);
    } else {
      onNavigate?.('Latest Jobs', { filterId: stateId === 'all' ? 'all' : 'state-govt', clearSearch: true });
    }
  };

  const handleQualificationClick = (qualId) => {
    if (onSelectQualification) {
      onSelectQualification(qualId);
      return;
    }
    setLocalSearch(qualId === 'all' ? '' : qualId);
    setLocalFilterLabel(qualId === 'all' ? '' : qualId);
    document.getElementById('latest-jobs-sec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const clearLocalFilter = () => {
    setLocalSearch('');
    setLocalFilterLabel('');
  };

  return (
    <main id="home" className="abc-home-root">
      <div className="abc-home-inner">
        {usingFallback && (
          <div className="abc-api-note" role="status">
            Showing built-in demonstration data. Connect your Flask + MySQL backend to display live updates.
          </div>
        )}

        {/* 1. Compact WhatsApp / Telegram Alert Channel Bar */}
        <JoinChannelBar />

        {(localSearch || searchQuery.trim()) && (
          <div className="abc-filter-bar" role="status">
            <span>
              Filtering Latest Jobs by:{' '}
              <strong>{localFilterLabel || localSearch || searchQuery.trim()}</strong>{' '}
              ({filteredJobs.length} result{filteredJobs.length === 1 ? '' : 's'})
            </span>
            {localSearch && (
              <button type="button" className="abc-filter-clear" onClick={clearLocalFilter}>
                × Clear Filter
              </button>
            )}
          </div>
        )}

        {/* 3. Exam Lifecycle: Apply + Deadlines side-by-side → State Jobs → Admit Card → Answer Key → Result */}
        <div className="abc-two-col">
          <LatestJobs
            jobs={filteredJobs}
            isDemo={!hasBackendJobs}
            onViewJob={(jobId) => onOpenJob?.(jobId)}
            onViewAll={() => onNavigate?.('Latest Jobs', { filterId: 'all', clearSearch: true })}
          />

          <ClosingSoonJobs
            jobs={baseJobs}
            onViewJob={(jobId) => onOpenJob?.(jobId)}
            onViewAll={() => onNavigate?.('Latest Jobs', { filterId: 'all', clearSearch: true })}
          />
        </div>

        <div className="abc-two-col">
          <StateJobNotifications
            jobs={baseJobs}
            onViewJob={(jobId) => onOpenJob?.(jobId)}
            onViewAll={() => handleStateClick('all')}
          />

          <LatestAdmitCards
            items={baseAdmit}
            isDemo={!hasBackendAdmit}
            onOpenItem={(id) => onOpenPortalItem?.('Admit Card', id)}
            onViewAll={() => onNavigate?.('Admit Card', { filterId: 'all', clearSearch: true })}
          />
        </div>

        <div className="abc-two-col">
          <AnswerKeys
            items={baseKeys}
            isDemo={!hasBackendKeys}
            onOpenItem={(id) => onOpenPortalItem?.('Answer Key', id)}
            onViewAll={() => onNavigate?.('Answer Key', { filterId: 'all', clearSearch: true })}
          />

          <LatestResults
            items={baseResults}
            isDemo={!hasBackendResults}
            onOpenItem={(id) => onOpenPortalItem?.('Results', id)}
            onViewAll={() => onNavigate?.('Results', { filterId: 'all', clearSearch: true })}
          />
        </div>

        <UpcomingJobs />

        {/* 4. Browse Shortcuts (with live counts on Qualifications) */}
        <QualificationJobs
          jobs={baseJobs}
          selectedQualification={selectedQualification}
          onSelectQualification={handleQualificationClick}
        />

        <JobCategories
          onSelectCategory={(catId) =>
            onNavigate?.('Latest Jobs', { filterId: catId, clearSearch: true })
          }
        />

        <StateWiseJobs onSelectState={handleStateClick} />

        {/* 5. Quick Access to Photo & PDF Studio (10 Tools) + Free Calculators + Live Widgets */}
        <ToolsQuickStrip onNavigate={onNavigate} />

        <CandidateTools />

        {/* 6. Alerts, Official Portals, Social & Domain Safety Notice */}
        <JobAlertCard
          jobsData={jobsData}
          currentUser={currentUser}
          initialProfile={initialAlertProfile}
          onCreateAccount={onCreateAlertAccount}
          onLoginClick={onOpenLogin}
          onSaveProfile={onSaveAlertProfile}
          onOpenJob={onOpenJob}
          onOpenDashboard={onOpenDashboard}
        />

        <OfficialPortals />

        <SocialLinks variant="section" />

        <DomainSafetyNotice />
      </div>
    </main>
  );
}
