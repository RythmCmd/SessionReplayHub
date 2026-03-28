import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Modal, Button, Icon, Checkbox } from 'nr1';
import { ALL_COLUMNS } from '../utils/columns';

const GROUPS = [
  { label: 'Core', ids: ['session', 'appName', 'accountId', 'source'] },
  { label: 'Timing', ids: ['timestamp', 'duration'] },
  { label: 'User & Device', ids: ['userAgentName', 'userAgentVersion', 'userAgentOS', 'deviceType', 'deviceManufacturer', 'deviceModel', 'osName', 'osVersion', 'appVersion'] },
  { label: 'Location', ids: ['city', 'countryCode', 'regionCode'] },
  { label: 'Navigation', ids: ['pageUrl', 'previousPageUrl'] },
  { label: 'Activity', ids: ['errorCount', 'ajaxCount', 'jsErrorCount', 'interactionCount'] },
  { label: 'Session Details', ids: ['browserInteractionId', 'category', 'trigger'] },
];

export default function ColumnSelector({ visibleColumns, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(visibleColumns);

  function handleOpen() {
    setDraft([...visibleColumns]);
    setOpen(true);
  }

  function handleApply() {
    onChange(draft);
    setOpen(false);
  }

  function toggle(id) {
    setDraft(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  }

  function toggleGroup(ids) {
    const allSelected = ids.every(id => draft.includes(id));
    if (allSelected) {
      setDraft(prev => prev.filter(id => !ids.includes(id)));
    } else {
      const missing = ids.filter(id => !draft.includes(id));
      setDraft(prev => [...prev, ...missing]);
    }
  }

  const colMap = Object.fromEntries(ALL_COLUMNS.map(c => [c.id, c]));

  return (
    <>
      <Button
        type={Button.TYPE.NORMAL}
        sizeType={Button.SIZE_TYPE.SMALL}
        iconType={Icon.TYPE.INTERFACE__VIEW__LAYER_LIST}
        onClick={handleOpen}
      >
        Columns
      </Button>

      <Modal hidden={!open} onClose={() => setOpen(false)}>
        <div className="column-selector">
          <div className="column-selector__header">
            <h2>Configure Columns</h2>
            <p>{draft.length} of {ALL_COLUMNS.length} columns selected</p>
          </div>

          <div className="column-selector__body">
            {GROUPS.map(group => {
              const groupCols = group.ids.map(id => colMap[id]).filter(Boolean);
              const allChecked = groupCols.every(c => draft.includes(c.id));
              const someChecked = groupCols.some(c => draft.includes(c.id));

              return (
                <div key={group.label} className="column-group">
                  <div className="column-group__header" onClick={() => toggleGroup(group.ids)}>
                    <Checkbox
                      checked={allChecked}
                      indeterminate={!allChecked && someChecked}
                      onChange={() => toggleGroup(group.ids)}
                      label={group.label}
                    />
                  </div>
                  <div className="column-group__items">
                    {groupCols.map(col => (
                      <label key={col.id} className="column-item">
                        <Checkbox
                          checked={draft.includes(col.id)}
                          onChange={() => toggle(col.id)}
                          label={col.label}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="column-selector__footer">
            <Button
              type={Button.TYPE.PLAIN}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type={Button.TYPE.PRIMARY}
              onClick={handleApply}
              disabled={draft.length === 0}
            >
              Apply
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

ColumnSelector.propTypes = {
  visibleColumns: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
};
