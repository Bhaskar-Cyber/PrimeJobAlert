import React from 'react';
import OfficialPortalGridPage from '../components/OfficialPortalGridPage.jsx';

export default function SyllabusPage({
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
      sectionId="syllabus"
      items={items}
      activeFilter={activeFilter}
      selectedState={selectedState}
      searchQuery={searchQuery}
      ctaLabel="Download Syllabus on Official Site"
      emptyTitle="No matching syllabus found"
      emptySubtitle="Clear your search or select All in the filter bar to view every syllabus PDF."
      onResetFilters={onResetFilters}
      savedIds={savedIds}
      onToggleSave={onToggleSave}
      onViewDetails={onViewDetails}
    />
  );
}
