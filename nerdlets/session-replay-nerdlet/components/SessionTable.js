import React, { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Table,
  TableHeader,
  TableHeaderCell,
  TableRow,
  TableRowCell,
  Icon,
  Button,
  Tooltip,
  Badge,
  EntityTitleTableRowCell,
} from 'nr1';
import { ALL_COLUMNS } from '../utils/columns';

const colMap = Object.fromEntries(ALL_COLUMNS.map(c => [c.id, c]));

function formatValue(col, value) {
  if (value === null || value === undefined || value === '') return '—';

  switch (col.type) {
    case 'date':
      return new Date(value).toLocaleString();
    case 'number':
      return typeof value === 'number' ? value.toLocaleString() : value;
    default:
      return String(value);
  }
}

function SortIcon({ direction }) {
  if (!direction) return null;
  return (
    <Icon
      type={
        direction === 'asc'
          ? Icon.TYPE.INTERFACE__CHEVRON__CHEVRON_TOP__WEIGHT_BOLD
          : Icon.TYPE.INTERFACE__CHEVRON__CHEVRON_BOTTOM__WEIGHT_BOLD
      }
    />
  );
}

export default function SessionTable({
  sessions,
  visibleColumns,
  loading,
  onReplay,
  totalCount,
}) {
  const [sortKey, setSortKey] = useState('timestamp');
  const [sortDir, setSortDir] = useState('desc');

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  }

  const sorted = useMemo(() => {
    if (!sortKey) return sessions;
    return [...sessions].sort((a, b) => {
      const col = colMap[sortKey];
      if (!col) return 0;
      let av = a[col.attribute] ?? a[sortKey];
      let bv = b[col.attribute] ?? b[sortKey];

      if (col.type === 'number' || col.type === 'date') {
        av = Number(av) || 0;
        bv = Number(bv) || 0;
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      av = String(av ?? '').toLowerCase();
      bv = String(bv ?? '').toLowerCase();
      return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }, [sessions, sortKey, sortDir]);

  const columns = visibleColumns.map(id => colMap[id]).filter(Boolean);

  if (!loading && sessions.length === 0) {
    return (
      <div className="empty-state">
        <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__PLAY_VIDEO} />
        <h3>No session replays found</h3>
        <p>
          Select accounts and adjust the time range to find session replays.
          Ensure session replay is enabled in your Browser agent settings.
        </p>
      </div>
    );
  }

  return (
    <div className="session-table-wrap">
      <div className="session-table-meta">
        <span className="result-count">
          {loading ? 'Loading…' : `${sessions.length.toLocaleString()} sessions`}
          {totalCount > sessions.length && (
            <span className="truncated-hint"> (showing {sessions.length} of {totalCount})</span>
          )}
        </span>
      </div>

      <Table items={sorted} className="session-table">
        <TableHeader>
          {/* Replay action column */}
          <TableHeaderCell width="60px" />
          {columns.map(col => (
            <TableHeaderCell
              key={col.id}
              sortable
              sortingOrder={sortKey === col.id ? (sortDir === 'asc' ? TableHeaderCell.SORTING_TYPE.ASCENDING : TableHeaderCell.SORTING_TYPE.DESCENDING) : TableHeaderCell.SORTING_TYPE.NONE}
              onClick={(evt, { nextSortingType }) => handleSort(col.id)}
            >
              {col.label}
            </TableHeaderCell>
          ))}
        </TableHeader>

        {({ item: session }) => (
          <TableRow>
            {/* Play button */}
            <TableRowCell>
              <Tooltip text="Play session replay">
                <Button
                  type={Button.TYPE.PRIMARY}
                  sizeType={Button.SIZE_TYPE.SMALL}
                  iconType={Icon.TYPE.INTERFACE__OPERATIONS__PLAY_VIDEO}
                  onClick={() => onReplay(session)}
                  className="play-btn"
                />
              </Tooltip>
            </TableRowCell>

            {columns.map(col => {
              const raw = session[col.attribute] ?? session[col.id];

              // Special rendering for certain columns
              if (col.id === 'source') {
                const src = session._source || 'browser';
                return (
                  <TableRowCell key={col.id}>
                    <Badge
                      type={src === 'mobile' ? Badge.TYPE.INFO : Badge.TYPE.SUCCESS}
                    >
                      {src === 'mobile' ? 'Mobile' : 'Browser'}
                    </Badge>
                  </TableRowCell>
                );
              }

              if (col.id === 'errorCount' && raw > 0) {
                return (
                  <TableRowCell key={col.id}>
                    <span className="error-count">
                      <Icon type={Icon.TYPE.INTERFACE__STATE__CRITICAL} />
                      {raw}
                    </span>
                  </TableRowCell>
                );
              }

              if (col.id === 'pageUrl' && raw) {
                return (
                  <TableRowCell key={col.id}>
                    <Tooltip text={raw}>
                      <span className="truncate-cell">{raw}</span>
                    </Tooltip>
                  </TableRowCell>
                );
              }

              if (col.id === 'session' && raw) {
                return (
                  <TableRowCell key={col.id}>
                    <code className="session-id">{String(raw).slice(0, 16)}…</code>
                  </TableRowCell>
                );
              }

              if (col.id === 'duration' && raw) {
                const secs = (Number(raw) / 1000).toFixed(1);
                return (
                  <TableRowCell key={col.id}>
                    {secs}s
                  </TableRowCell>
                );
              }

              return (
                <TableRowCell key={col.id}>
                  {formatValue(col, raw)}
                </TableRowCell>
              );
            })}
          </TableRow>
        )}
      </Table>
    </div>
  );
}

SessionTable.propTypes = {
  sessions: PropTypes.arrayOf(PropTypes.object).isRequired,
  visibleColumns: PropTypes.arrayOf(PropTypes.string).isRequired,
  loading: PropTypes.bool,
  onReplay: PropTypes.func.isRequired,
  totalCount: PropTypes.number,
};

SessionTable.defaultProps = {
  loading: false,
  totalCount: 0,
};
