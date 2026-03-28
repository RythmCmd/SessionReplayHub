// All available columns for the session replay table
// Each column maps to a NRQL attribute

export const ALL_COLUMNS = [
  // Core identification
  { id: 'session', label: 'Session ID', attribute: 'session', type: 'string', defaultVisible: true },
  { id: 'appName', label: 'App Name', attribute: 'appName', type: 'string', defaultVisible: true },
  { id: 'accountId', label: 'Account', attribute: '_accountId', type: 'string', defaultVisible: true },
  { id: 'source', label: 'Source', attribute: '_source', type: 'string', defaultVisible: true },

  // Timing
  { id: 'timestamp', label: 'Time', attribute: 'timestamp', type: 'date', defaultVisible: true },
  { id: 'duration', label: 'Duration (ms)', attribute: 'duration', type: 'number', defaultVisible: true },

  // User / Device
  { id: 'userAgentName', label: 'Browser', attribute: 'userAgentName', type: 'string', defaultVisible: true },
  { id: 'userAgentVersion', label: 'Browser Version', attribute: 'userAgentVersion', type: 'string', defaultVisible: false },
  { id: 'userAgentOS', label: 'OS', attribute: 'userAgentOS', type: 'string', defaultVisible: true },
  { id: 'deviceType', label: 'Device Type', attribute: 'deviceType', type: 'string', defaultVisible: true },
  { id: 'deviceManufacturer', label: 'Manufacturer', attribute: 'deviceManufacturer', type: 'string', defaultVisible: false },
  { id: 'deviceModel', label: 'Model', attribute: 'deviceModel', type: 'string', defaultVisible: false },

  // Location
  { id: 'city', label: 'City', attribute: 'city', type: 'string', defaultVisible: false },
  { id: 'countryCode', label: 'Country', attribute: 'countryCode', type: 'string', defaultVisible: true },
  { id: 'regionCode', label: 'Region', attribute: 'regionCode', type: 'string', defaultVisible: false },

  // Page / URL
  { id: 'pageUrl', label: 'Page URL', attribute: 'pageUrl', type: 'string', defaultVisible: true },
  { id: 'previousPageUrl', label: 'Previous URL', attribute: 'previousPageUrl', type: 'string', defaultVisible: false },

  // Errors & Activity
  { id: 'errorCount', label: 'Errors', attribute: 'errorCount', type: 'number', defaultVisible: true },
  { id: 'ajaxCount', label: 'AJAX Calls', attribute: 'ajaxCount', type: 'number', defaultVisible: false },
  { id: 'jsErrorCount', label: 'JS Errors', attribute: 'jsErrorCount', type: 'number', defaultVisible: false },
  { id: 'interactionCount', label: 'Interactions', attribute: 'interactionCount', type: 'number', defaultVisible: false },

  // Mobile specific
  { id: 'osName', label: 'OS Name', attribute: 'osName', type: 'string', defaultVisible: false },
  { id: 'osVersion', label: 'OS Version', attribute: 'osVersion', type: 'string', defaultVisible: false },
  { id: 'appVersion', label: 'App Version', attribute: 'appVersion', type: 'string', defaultVisible: false },

  // Session details
  { id: 'browserInteractionId', label: 'Interaction ID', attribute: 'browserInteractionId', type: 'string', defaultVisible: false },
  { id: 'category', label: 'Category', attribute: 'category', type: 'string', defaultVisible: false },
  { id: 'trigger', label: 'Trigger', attribute: 'trigger', type: 'string', defaultVisible: false },
];

export const DEFAULT_VISIBLE_COLUMNS = ALL_COLUMNS.filter(c => c.defaultVisible).map(c => c.id);

export const BROWSER_SELECT_ATTRIBUTES = ALL_COLUMNS
  .filter(c => !['deviceManufacturer', 'deviceModel', 'osName', 'osVersion', 'appVersion', 'interactionCount'].includes(c.id))
  .map(c => c.attribute)
  .filter(a => !a.startsWith('_'));

export const MOBILE_SELECT_ATTRIBUTES = ALL_COLUMNS
  .filter(c => !['userAgentName', 'userAgentVersion', 'userAgentOS', 'ajaxCount', 'jsErrorCount', 'browserInteractionId', 'category', 'trigger'].includes(c.id))
  .map(c => c.attribute)
  .filter(a => !a.startsWith('_'));
