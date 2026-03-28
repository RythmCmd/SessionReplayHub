import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Modal, Button, Icon, Spinner, NerdGraphQuery } from 'nr1';
import { buildEntityGuidQuery } from '../utils/queries';

/**
 * SessionPlayer renders a modal that either:
 * 1. Deep-links to New Relic's native session replay player using the entity GUID, or
 * 2. Shows an embedded replay player via the NR1 navigation API
 */
export default function SessionPlayer({ session, onClose }) {
  const [entityGuid, setEntityGuid] = useState(null);
  const [loadingGuid, setLoadingGuid] = useState(false);
  const [error, setError] = useState(null);

  if (!session) return null;

  const {
    session: sessionId,
    appName,
    accountId,
    timestamp,
    duration,
    pageUrl,
    userAgentName,
    userAgentOS,
    deviceType,
    errorCount,
    browserInteractionId,
  } = session;

  const replayUrl = entityGuid
    ? `https://one.newrelic.com/browser/${entityGuid}/session-replay?sessionId=${encodeURIComponent(sessionId)}`
    : null;

  function handleOpenInNR() {
    if (replayUrl) {
      window.open(replayUrl, '_blank', 'noopener,noreferrer');
    }
  }

  const durationSec = duration ? (duration / 1000).toFixed(1) : '—';
  const formattedTime = timestamp
    ? new Date(timestamp).toLocaleString()
    : '—';

  return (
    <Modal hidden={false} onClose={onClose}>
      <div className="session-player">
        <div className="session-player__header">
          <div className="session-player__title">
            <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__PLAY_VIDEO} />
            <h2>Session Replay</h2>
          </div>
          <button className="icon-button" onClick={onClose} type="button">
            <Icon type={Icon.TYPE.INTERFACE__SIGN__CLOSE} />
          </button>
        </div>

        <div className="session-player__meta">
          <div className="meta-grid">
            <MetaItem icon={Icon.TYPE.INTERFACE__OPERATIONS__GROUP} label="App" value={appName} />
            <MetaItem icon={Icon.TYPE.INTERFACE__INFO__INFO} label="Account" value={`#${accountId}`} />
            <MetaItem icon={Icon.TYPE.INTERFACE__OPERATIONS__CLOCK__V_ALTERNATE} label="Time" value={formattedTime} />
            <MetaItem icon={Icon.TYPE.INTERFACE__OPERATIONS__CLOCK__V_ALTERNATE} label="Duration" value={`${durationSec}s`} />
            <MetaItem icon={Icon.TYPE.HARDWARE__GENERIC__BROWSER} label="Browser" value={userAgentName || '—'} />
            <MetaItem icon={Icon.TYPE.HARDWARE__GENERIC__SMARTPHONE} label="Device" value={deviceType || '—'} />
            {errorCount > 0 && (
              <MetaItem
                icon={Icon.TYPE.INTERFACE__STATE__CRITICAL}
                label="Errors"
                value={String(errorCount)}
                highlight
              />
            )}
          </div>
          {pageUrl && (
            <div className="meta-url">
              <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__EXTERNAL_LINK} />
              <span className="truncate" title={pageUrl}>{pageUrl}</span>
            </div>
          )}
        </div>

        <div className="session-player__content">
          {/* Fetch entity GUID to build the replay URL */}
          <NerdGraphQuery query={buildEntityGuidQuery(accountId, appName)}>
            {({ loading, error: gqlError, data }) => {
              if (loading) {
                return (
                  <div className="player-placeholder">
                    <Spinner />
                    <p>Loading replay link…</p>
                  </div>
                );
              }

              const entities = data?.actor?.entitySearch?.results?.entities || [];
              const entity = entities[0];
              const guid = entity?.guid;

              if (!guid) {
                return (
                  <div className="player-placeholder player-placeholder--warn">
                    <Icon type={Icon.TYPE.INTERFACE__STATE__WARNING} />
                    <p>Could not find entity for <strong>{appName}</strong>.</p>
                    <p className="hint">
                      Ensure the Browser agent is installed and session replay is enabled for this app.
                    </p>
                    <div className="session-id-info">
                      <span>Session ID:</span>
                      <code>{sessionId}</code>
                    </div>
                  </div>
                );
              }

              const nrUrl = `https://one.newrelic.com/browser/${guid}/session-replay?sessionId=${encodeURIComponent(sessionId)}`;

              return (
                <div className="player-launch">
                  <div className="player-launch__icon">
                    <Icon type={Icon.TYPE.INTERFACE__OPERATIONS__PLAY_VIDEO} color="#00ac69" />
                  </div>
                  <h3>Ready to replay</h3>
                  <p>
                    Open this session in New Relic's session replay player.
                    The player provides full scrubbing, annotation, and error tracking.
                  </p>

                  <div className="session-id-box">
                    <label>Session ID</label>
                    <code>{sessionId}</code>
                  </div>

                  {browserInteractionId && (
                    <div className="session-id-box">
                      <label>Interaction ID</label>
                      <code>{browserInteractionId}</code>
                    </div>
                  )}

                  <div className="player-launch__actions">
                    <Button
                      type={Button.TYPE.PRIMARY}
                      iconType={Icon.TYPE.INTERFACE__OPERATIONS__EXTERNAL_LINK}
                      onClick={() => window.open(nrUrl, '_blank', 'noopener,noreferrer')}
                    >
                      Open Replay in New Relic
                    </Button>
                  </div>

                  <div className="player-launch__hint">
                    <Icon type={Icon.TYPE.INTERFACE__INFO__INFO} />
                    <span>
                      Session replays are stored for 8 days by default. Ensure the session is within
                      the retention window.
                    </span>
                  </div>
                </div>
              );
            }}
          </NerdGraphQuery>
        </div>
      </div>
    </Modal>
  );
}

function MetaItem({ icon, label, value, highlight }) {
  return (
    <div className={`meta-item ${highlight ? 'meta-item--highlight' : ''}`}>
      <Icon type={icon} />
      <span className="meta-label">{label}</span>
      <span className="meta-value">{value || '—'}</span>
    </div>
  );
}

MetaItem.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.string,
  highlight: PropTypes.bool,
};

SessionPlayer.propTypes = {
  session: PropTypes.shape({
    session: PropTypes.string,
    appName: PropTypes.string,
    accountId: PropTypes.number,
    timestamp: PropTypes.number,
    duration: PropTypes.number,
    pageUrl: PropTypes.string,
    userAgentName: PropTypes.string,
    userAgentOS: PropTypes.string,
    deviceType: PropTypes.string,
    errorCount: PropTypes.number,
    browserInteractionId: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
};
