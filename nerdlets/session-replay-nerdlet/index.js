import React, { useState, useEffect, useCallback } from 'react';
import {
  NerdGraphQuery,
  NrqlQuery,
  Spinner,
  Icon,
  Button,
  TextField,
  Select,
  SelectItem,
  Toast,
  UserStorageQuery,
  UserStorageMutation,
} from 'nr1';

import AccountMultiSelect from './components/AccountMultiSelect';
import ColumnSelector from './components/ColumnSelector';
import SessionTable from './components/SessionTable';
import SessionPlayer from './components/SessionPlayer';

import { DEFAULT_VISIBLE_COLUMNS } from './utils/columns';
import {
  buildBrowserQuery,
  buildMobileQuery,
  ACCOUNTS_QUERY,
  TIME_RANGE_OPTIONS,
  SOURCE_OPTIONS,
} from './utils/queries';

const STORAGE_COLLECTION = 'sessionReplayHub';
const STORAGE_DOCUMENT = 'preferences';

export default function SessionReplayHub() {
  // Account selection
  const [selectedAccountIds, setSelectedAccountIds] = useState([]);

  // Filters
  const [timeRange, setTimeRange] = useState('3 hours');
  const [source, setSource] = useState('browser');
  const [searchFilter, setSearchFilter] = useState('');
  const [appliedFilter, setAppliedFilter] = useState('');

  // Columns
  const [visibleColumns, setVisibleColumns] = useState(DEFAULT_VISIBLE_COLUMNS);

  // Data
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Player
  const [activeSession, setActiveSession] = useState(null);

  // Load stored preferences on mount
  useEffect(() => {
    UserStorageQuery.query({
      collection: STORAGE_COLLECTION,
      documentId: STORAGE_DOCUMENT,
    }).then(({ data }) => {
      if (data?.actor?.nerdStorage?.document) {
        const prefs = data.actor.nerdStorage.document;
        if (prefs.visibleColumns?.length) setVisibleColumns(prefs.visibleColumns);
        if (prefs.timeRange) setTimeRange(prefs.timeRange);
        if (prefs.source) setSource(prefs.source);
      }
    }).catch(() => {});
  }, []);

  // Save preferences when they change
  useEffect(() => {
    UserStorageMutation.mutate({
      actionType: UserStorageMutation.ACTION_TYPE.WRITE_DOCUMENT,
      collection: STORAGE_COLLECTION,
      documentId: STORAGE_DOCUMENT,
      document: { visibleColumns, timeRange, source },
    }).catch(() => {});
  }, [visibleColumns, timeRange, source]);

  // Fetch session data across all selected accounts
  const fetchSessions = useCallback(async () => {
    if (selectedAccountIds.length === 0) {
      setSessions([]);
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const fetchForSource = async (src) => {
        const nrql = src === 'mobile'
          ? buildMobileQuery({ timeRange, filter: appliedFilter })
          : buildBrowserQuery({ timeRange, filter: appliedFilter });

        const accountQueries = selectedAccountIds.map(accountId => ({
          accountId,
          query: nrql,
        }));

        // Execute all account queries in parallel via NerdGraph batch
        const batchQuery = buildBatchNerdGraphQuery(accountQueries);
        const { data, errors } = await NerdGraphQuery.query({ query: batchQuery });

        if (errors?.length) {
          console.warn('NerdGraph errors:', errors);
        }

        const results = [];
        selectedAccountIds.forEach((accountId, idx) => {
          const key = `account_${idx}`;
          const rows = data?.[key]?.account?.nrql?.results || [];
          rows.forEach(row => {
            results.push({
              ...row,
              _accountId: accountId,
              _source: src,
              // Normalize mobile sessionId -> session
              session: row.session || row.sessionId || row['session.id'],
            });
          });
        });

        return results;
      };

      let allSessions = [];
      if (source === 'both') {
        const [browser, mobile] = await Promise.all([
          fetchForSource('browser'),
          fetchForSource('mobile'),
        ]);
        allSessions = [...browser, ...mobile];
      } else {
        allSessions = await fetchForSource(source);
      }

      // Sort by timestamp descending
      allSessions.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      setSessions(allSessions);
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
      setErrorMsg('Failed to load session data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [selectedAccountIds, timeRange, appliedFilter, source]);

  // Auto-fetch when accounts, time range, or source changes
  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  function handleApplyFilter() {
    setAppliedFilter(searchFilter.trim());
  }

  function handleColumnsChange(cols) {
    setVisibleColumns(cols);
  }

  return (
    <div className="session-replay-hub">
      {/* Header */}
      <div className="hub-header">
        <div className="hub-header__title">
          <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__PLAY_VIDEO} color="#00ac69" />
          <h1>Session Replay Hub</h1>
          <span className="hub-header__subtitle">
            Cross-account browser &amp; mobile sessions
          </span>
        </div>
        <div className="hub-header__actions">
          <Button
            type={Button.TYPE.NORMAL}
            sizeType={Button.SIZE_TYPE.SMALL}
            iconType={Icon.TYPE.INTERFACE__OPERATIONS__REFRESH}
            onClick={fetchSessions}
            loading={loading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="hub-toolbar">
        <div className="toolbar-row">
          {/* Account multi-select */}
          <div className="toolbar-item toolbar-item--wide">
            <label className="toolbar-label">Accounts</label>
            <AccountMultiSelect
              selectedIds={selectedAccountIds}
              onChange={setSelectedAccountIds}
            />
          </div>

          {/* Source selector */}
          <div className="toolbar-item">
            <label className="toolbar-label">Source</label>
            <Select
              value={source}
              onChange={(evt, value) => setSource(value)}
            >
              {SOURCE_OPTIONS.map(o => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </Select>
          </div>

          {/* Time range */}
          <div className="toolbar-item">
            <label className="toolbar-label">Time range</label>
            <Select
              value={timeRange}
              onChange={(evt, value) => setTimeRange(value)}
            >
              {TIME_RANGE_OPTIONS.map(o => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </Select>
          </div>

          {/* Column selector */}
          <div className="toolbar-item toolbar-item--right">
            <ColumnSelector
              visibleColumns={visibleColumns}
              onChange={handleColumnsChange}
            />
          </div>
        </div>

        {/* Filter row */}
        <div className="toolbar-row toolbar-row--filter">
          <div className="toolbar-item toolbar-item--grow">
            <TextField
              placeholder="Filter: e.g. appName = 'MyApp' OR countryCode = 'US'"
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleApplyFilter()}
              type={TextField.TYPE.SEARCH}
              className="filter-input"
            />
          </div>
          <Button
            type={Button.TYPE.PRIMARY}
            sizeType={Button.SIZE_TYPE.SMALL}
            onClick={handleApplyFilter}
          >
            Apply filter
          </Button>
          {appliedFilter && (
            <Button
              type={Button.TYPE.PLAIN}
              sizeType={Button.SIZE_TYPE.SMALL}
              iconType={Icon.TYPE.INTERFACE__SIGN__CLOSE}
              onClick={() => {
                setSearchFilter('');
                setAppliedFilter('');
              }}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Active filter badge */}
        {appliedFilter && (
          <div className="active-filter-bar">
            <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__FILTER} />
            <code>{appliedFilter}</code>
          </div>
        )}
      </div>

      {/* No accounts selected */}
      {selectedAccountIds.length === 0 && !loading && (
        <div className="empty-state empty-state--accounts">
          <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__GROUP} />
          <h3>Select accounts to get started</h3>
          <p>
            Use the account selector above to choose one or more New Relic accounts.
            Session replay data will be loaded from all selected accounts.
          </p>
        </div>
      )}

      {/* Error */}
      {errorMsg && (
        <div className="error-banner">
          <Icon type={Icon.TYPE.INTERFACE__STATE__CRITICAL} />
          <span>{errorMsg}</span>
          <Button
            type={Button.TYPE.PLAIN}
            sizeType={Button.SIZE_TYPE.SMALL}
            onClick={fetchSessions}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && selectedAccountIds.length > 0 && (
        <div className="loading-overlay">
          <Spinner type={Spinner.TYPE.DOT} />
          <span>
            Loading sessions from {selectedAccountIds.length} account
            {selectedAccountIds.length !== 1 ? 's' : ''}…
          </span>
        </div>
      )}

      {/* Session table */}
      {!loading && selectedAccountIds.length > 0 && (
        <SessionTable
          sessions={sessions}
          visibleColumns={visibleColumns}
          loading={loading}
          onReplay={session => setActiveSession(session)}
          totalCount={sessions.length}
        />
      )}

      {/* Session player modal */}
      {activeSession && (
        <SessionPlayer
          session={activeSession}
          onClose={() => setActiveSession(null)}
        />
      )}
    </div>
  );
}

/**
 * Build a NerdGraph query that fetches NRQL results for multiple accounts
 * in a single round-trip using field aliasing.
 */
function buildBatchNerdGraphQuery(accountQueries) {
  const fields = accountQueries
    .map(({ accountId, query }, idx) => {
      const escaped = query.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      return `account_${idx}: actor { account(id: ${accountId}) { nrql(query: "${escaped}") { results } } }`;
    })
    .join('\n');
  return `{ ${fields} }`;
}
