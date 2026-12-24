import React from 'react';
import OfficialPortalGridPage from '../components/OfficialPortalGridPage.jsx';

export default function AdmitCardPage({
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
      sectionId="admit-card"
      items={items}
      activeFilter={activeFilter}
      selectedState={selectedState}
      searchQuery={searchQuery}
      ctaLabel="Download on Official Site"
      emptyTitle="No matching admit cards found"
      emptySubtitle="Clear your search or select All in the filter bar to view every available hall ticket."
      onResetFilters={onResetFilters}
      savedIds={savedIds}
      onToggleSave={onToggleSave}
      onViewDetails={onViewDetails}
    />
  );
}
