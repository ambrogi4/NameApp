import React, { useState, useEffect, useCallback } from 'react';

/**
 * Custom header component for the selection column with two checkboxes:
 * - Top checkbox (A): Select/deselect ALL records
 * - Bottom checkbox (S): Select/deselect only FILTERED/visible records
 */
const SelectionHeaderComponent = (props) => {
  const [allChecked, setAllChecked] = useState(false);
  const [filteredChecked, setFilteredChecked] = useState(false);

  const updateCheckboxStates = useCallback(() => {
    const api = props.api;
    if (!api) return;

    // Get all rows and selected rows
    const allRowCount = api.getDisplayedRowCount();
    const selectedNodes = api.getSelectedNodes();
    const selectedCount = selectedNodes.filter(n => !n.rowPinned).length;

    // Update "All" checkbox state
    setAllChecked(allRowCount > 0 && selectedCount === allRowCount);

    // Update "Selected" checkbox state (filtered rows)
    let visibleCount = 0;
    let visibleSelectedCount = 0;
    api.forEachNodeAfterFilter((node) => {
      if (!node.rowPinned) {
        visibleCount++;
        if (node.isSelected()) {
          visibleSelectedCount++;
        }
      }
    });
    setFilteredChecked(visibleCount > 0 && visibleSelectedCount === visibleCount);
  }, [props.api]);

  // Listen for selection and filter changes
  useEffect(() => {
    const api = props.api;
    if (!api) return;

    updateCheckboxStates();

    const onSelectionChanged = () => updateCheckboxStates();
    const onFilterChanged = () => updateCheckboxStates();

    api.addEventListener('selectionChanged', onSelectionChanged);
    api.addEventListener('filterChanged', onFilterChanged);

    return () => {
      api.removeEventListener('selectionChanged', onSelectionChanged);
      api.removeEventListener('filterChanged', onFilterChanged);
    };
  }, [props.api, updateCheckboxStates]);

  const handleAllClick = () => {
    const api = props.api;
    if (!api) return;

    if (allChecked) {
      api.deselectAll();
    } else {
      api.selectAll();
    }
  };

  const handleFilteredClick = () => {
    const api = props.api;
    if (!api) return;

    const shouldSelect = !filteredChecked;

    api.forEachNodeAfterFilter((node) => {
      if (!node.rowPinned) {
        node.setSelected(shouldSelect);
      }
    });
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-around',
      height: '100%',
      padding: '2px 0',
    }}>
      {/* Top checkbox - Select All */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '2px',
        height: '50%',
      }}>
        <input
          type="checkbox"
          checked={allChecked}
          onChange={handleAllClick}
          title="Select/deselect all records"
          style={{ margin: 0, cursor: 'pointer' }}
        />
        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#666' }}>A</span>
      </div>

      {/* Bottom checkbox - Select Filtered */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '2px',
        height: '50%',
      }}>
        <input
          type="checkbox"
          checked={filteredChecked}
          onChange={handleFilteredClick}
          title="Select/deselect filtered/visible records"
          style={{ margin: 0, cursor: 'pointer' }}
        />
        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#666' }}>S</span>
      </div>
    </div>
  );
};

export default SelectionHeaderComponent;
