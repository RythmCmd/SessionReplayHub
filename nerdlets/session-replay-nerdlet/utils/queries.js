import { BROWSER_SELECT_ATTRIBUTES, MOBILE_SELECT_ATTRIBUTES } from './columns';

/**
 * Build NRQL query for browser session replays.
 * Queries BrowserInteraction events where hasReplay = true.
 */
export function buildBrowserQuery({ timeRange = '3 hours', limit = 200, filter = '' }) {
  const attrs = BROWSER_SELECT_ATTRIBUTES.join(', ');
  const whereClause = filter
    ? `WHERE hasReplay = true AND (${filter})`
    : 'WHERE hasReplay = true';
  return `SELECT session, appName, timestamp, duration, userAgentName, userAgentVersion, userAgentOS, deviceType, city, countryCode, regionCode, pageUrl, previousPageUrl, errorCount, ajaxCount, jsErrorCount, browserInteractionId, category, trigger FROM BrowserInteraction ${whereClause} SINCE ${timeRange} ago LIMIT ${limit}`;
}

/**
 * Build NRQL query for mobile session replays.
 * Queries MobileSession events.
 */
export function buildMobileQuery({ timeRange = '3 hours', limit = 200, filter = '' }) {
  const whereClause = filter ? `WHERE (${filter})` : '';
  return `SELECT sessionId AS session, appName, timestamp, duration, deviceManufacturer, deviceModel, osName, osVersion, appVersion, city, countryCode, regionCode, errorCount, interactionCount FROM MobileSession ${whereClause} SINCE ${timeRange} ago LIMIT ${limit}`;
}

/**
 * NerdGraph query to fetch all accessible accounts.
 */
export const ACCOUNTS_QUERY = `
  {
    actor {
      accounts {
        id
        name
      }
    }
  }
`;

/**
 * Build a multi-account NerdGraph NRQL query.
 * Returns an array of { accountId, nrql } objects to query in parallel.
 */
export function buildNerdGraphBatchQuery(accountIds, { timeRange, limit, filter, source }) {
  const queries = accountIds.map((accountId, idx) => {
    const nrql = source === 'mobile'
      ? buildMobileQuery({ timeRange, limit, filter })
      : buildBrowserQuery({ timeRange, limit, filter });
    return `
      account_${idx}: actor {
        account(id: ${accountId}) {
          nrql(query: "${nrql.replace(/"/g, '\\"')}") {
            results
          }
        }
      }
    `;
  });

  return `{ ${queries.join('\n')} }`;
}

/**
 * Build NerdGraph query to fetch entity GUID for a browser app
 * so we can deep-link into the session replay player.
 */
export function buildEntityGuidQuery(accountId, appName) {
  return `
    {
      actor {
        entitySearch(query: "accountId = ${accountId} AND name = '${appName.replace(/'/g, "\\'")}' AND type = 'APPLICATION'") {
          results {
            entities {
              guid
              name
              accountId
              entityType
            }
          }
        }
      }
    }
  `;
}

export const TIME_RANGE_OPTIONS = [
  { label: 'Last 30 minutes', value: '30 minutes' },
  { label: 'Last 1 hour', value: '1 hour' },
  { label: 'Last 3 hours', value: '3 hours' },
  { label: 'Last 6 hours', value: '6 hours' },
  { label: 'Last 12 hours', value: '12 hours' },
  { label: 'Last 24 hours', value: '24 hours' },
  { label: 'Last 3 days', value: '3 days' },
  { label: 'Last 7 days', value: '7 days' },
];

export const SOURCE_OPTIONS = [
  { label: 'Browser', value: 'browser' },
  { label: 'Mobile', value: 'mobile' },
  { label: 'Both', value: 'both' },
];
