import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { NerdGraphQuery, Spinner, Icon, TextField, Button } from 'nr1';
import { ACCOUNTS_QUERY } from '../utils/queries';

export default function AccountMultiSelect({ selectedIds, onChange }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function toggleAccount(id) {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter(s => s !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  function selectAll(accounts) {
    onChange(accounts.map(a => a.id));
  }

  function clearAll() {
    onChange([]);
  }

  return (
    <NerdGraphQuery query={ACCOUNTS_QUERY}>
      {({ loading, error, data }) => {
        if (loading) return <Spinner inline />;
        if (error) return <span className="error-text">Failed to load accounts</span>;

        const accounts = (data?.actor?.accounts || []).sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        const filtered = accounts.filter(a =>
          a.name.toLowerCase().includes(search.toLowerCase()) ||
          String(a.id).includes(search)
        );

        const selectedNames = accounts
          .filter(a => selectedIds.includes(a.id))
          .map(a => a.name);

        const label =
          selectedIds.length === 0
            ? 'Select accounts…'
            : selectedIds.length === accounts.length
            ? 'All accounts'
            : selectedNames.length <= 2
            ? selectedNames.join(', ')
            : `${selectedNames.slice(0, 2).join(', ')} +${selectedNames.length - 2} more`;

        return (
          <div className="account-multi-select" ref={ref}>
            <button
              className={`account-multi-select__trigger ${open ? 'open' : ''}`}
              onClick={() => setOpen(o => !o)}
              type="button"
            >
              <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__GROUP} />
              <span className="account-multi-select__label">{label}</span>
              <span className="account-multi-select__count">
                {selectedIds.length > 0 && (
                  <span className="badge">{selectedIds.length}</span>
                )}
              </span>
              <Icon
                type={open
                  ? Icon.TYPE.INTERFACE__CHEVRON__CHEVRON_TOP__V_ALTERNATE
                  : Icon.TYPE.INTERFACE__CHEVRON__CHEVRON_BOTTOM__V_ALTERNATE}
              />
            </button>

            {open && (
              <div className="account-multi-select__dropdown">
                <div className="account-multi-select__search">
                  <TextField
                    placeholder="Search accounts…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    type={TextField.TYPE.SEARCH}
                  />
                </div>
                <div className="account-multi-select__actions">
                  <button
                    className="link-button"
                    onClick={() => selectAll(accounts)}
                    type="button"
                  >
                    Select all
                  </button>
                  <span className="separator">·</span>
                  <button
                    className="link-button"
                    onClick={clearAll}
                    type="button"
                  >
                    Clear
                  </button>
                </div>
                <ul className="account-multi-select__list">
                  {filtered.length === 0 && (
                    <li className="account-multi-select__empty">No accounts found</li>
                  )}
                  {filtered.map(account => {
                    const checked = selectedIds.includes(account.id);
                    return (
                      <li
                        key={account.id}
                        className={`account-multi-select__item ${checked ? 'selected' : ''}`}
                        onClick={() => toggleAccount(account.id)}
                      >
                        <span className={`checkbox ${checked ? 'checked' : ''}`}>
                          {checked && <Icon type={Icon.TYPE.INTERFACE__SIGN__CHECKMARK} />}
                        </span>
                        <span className="account-name">{account.name}</span>
                        <span className="account-id">#{account.id}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="account-multi-select__footer">
                  <Button
                    type={Button.TYPE.PRIMARY}
                    sizeType={Button.SIZE_TYPE.SMALL}
                    onClick={() => setOpen(false)}
                  >
                    Apply ({selectedIds.length} selected)
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </NerdGraphQuery>
  );
}

AccountMultiSelect.propTypes = {
  selectedIds: PropTypes.arrayOf(PropTypes.number).isRequired,
  onChange: PropTypes.func.isRequired,
};
