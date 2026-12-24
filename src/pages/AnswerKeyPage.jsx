import React from 'react';
import OfficialPortalGridPage from '../components/OfficialPortalGridPage.jsx';

export default function AnswerKeyPage({
  items,
  activeFilter,
  selectedState,
  searchQuery,
  onResetFilters,
  savedIds,
  onToggleSave,
  onViewDetails,
}) {
  return (
    <OfficialPortalGridPage
      sectionId="answer-key"
      items={items}
      activeFilter={activeFilter}
      selectedState={selectedState}
      searchQuery={searchQuery}
      ctaLabel="Download Key on Official Site"
      emptyTitle="No matching answer keys found"
      emptySubtitle="Clear your search or select All in the filter bar to view every released answer key."
      onResetFilters={onResetFilters}
      savedIds={savedIds}
      onToggleSave={onToggleSave}
      onViewDetails={onViewDetails}
    />
  );
}
