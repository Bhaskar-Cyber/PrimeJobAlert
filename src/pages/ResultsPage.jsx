import React from 'react';
import OfficialPortalGridPage from '../components/OfficialPortalGridPage.jsx';

export default function ResultsPage({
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
      sectionId="results"
      items={items}
      activeFilter={activeFilter}
      selectedState={selectedState}
      searchQuery={searchQuery}
      ctaLabel="Check Result on Official Site"
      emptyTitle="No matching exam results found"
      emptySubtitle="Clear your search or select All in the filter bar to view every declared result."
      onResetFilters={onResetFilters}
      savedIds={savedIds}
      onToggleSave={onToggleSave}
      onViewDetails={onViewDetails}
    />
  );
}
