# Session Replay Hub

A New Relic One (NR1) application that provides a unified view of browser and mobile session replays across multiple New Relic accounts. Select accounts, configure columns, filter sessions, and launch replays — all from a single interface.

---

## Features

- **Multi-account selector** — query session replay data from one or more accounts simultaneously
- **Browser & Mobile support** — toggle between `BrowserInteraction` and `MobileSession` data sources
- **Configurable columns** — 25 attributes across 7 groups; preferences are persisted per user
- **Sortable table** — click any column header to sort ascending/descending
- **NRQL filter bar** — apply custom WHERE clause filters across all selected accounts
- **Session player** — click the play button on any row to launch New Relic's native replay player
- **Time range picker** — 30 minutes to 7 days
- **Persistent preferences** — column layout and filters saved via NerdStorage

---

## Prerequisites

| Requirement | Version |
|---|---|
| Node.js | >= 16.x |
| npm | >= 7.x |
| New Relic One CLI (`nr1`) | >= 2.x |
| New Relic account | Browser Pro or Mobile with Session Replay enabled |

### Install the NR1 CLI

```bash
npm install -g @newrelic/nr1
```

Verify installation:

```bash
nr1 --version
```

---

## Project Structure

```
session-replay-hub/
├── nr1.json                                  # Nerdpack manifest
├── package.json
├── .eslintrc.js
├── .gitignore
├── launchers/
│   └── session-replay-launcher/
│       └── nr1.json                          # Launcher manifest
└── nerdlets/
    └── session-replay-nerdlet/
        ├── nr1.json                          # Nerdlet manifest
        ├── index.js                          # Main app component
        ├── styles.scss                       # Global styles
        ├── components/
        │   ├── AccountMultiSelect.js         # Multi-account dropdown
        │   ├── ColumnSelector.js             # Add/remove columns modal
        │   ├── SessionTable.js               # Sortable data table
        │   └── SessionPlayer.js             # Replay launcher modal
        └── utils/
            ├── columns.js                    # Column definitions (25 attributes)
            └── queries.js                    # NRQL & NerdGraph query builders
```

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/RythmCmd/SessionReplayHub.git
cd SessionReplayHub
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add a New Relic profile

You need a **User API Key** from the New Relic account you want to develop against.

**Get your API key:**
1. Log into [one.newrelic.com](https://one.newrelic.com)
2. Go to **Profile → API Keys** (or visit `https://one.newrelic.com/api-keys`)
3. Click **Create a key** → Type: **User**
4. Copy the key (starts with `NRAK-...`)

**Add it as an nr1 profile:**

```bash
# US data center
nr1 profiles:add --name my-profile --api-key NRAK-XXXXXXXXX --region us

# EU data center
nr1 profiles:add --name my-profile --api-key NRAK-XXXXXXXXX --region eu
```

Verify the profile was added:

```bash
nr1 profiles:list
```

### 4. Start the development server

```bash
nr1 nerdpack:serve --profile my-profile
```

You should see:

```
✔  Nerdpack built successfully!
✔  Server ready! Test it at: https://one.newrelic.com/?nerdpacks=local
```

### 5. Open the app

1. Log into [one.newrelic.com](https://one.newrelic.com) **as the same user** whose API key you used
2. Open: `https://one.newrelic.com/?nerdpacks=local`
3. Find **Session Replay Hub** in the launcher and click it
4. If prompted to trust the local nerdpack, click **Allow**

> **EU accounts:** use `https://one.eu.newrelic.com/?nerdpacks=local` instead.

---

## Using the App

### Select accounts
Click the **Accounts** dropdown to search and select one or more accounts. The app queries all selected accounts simultaneously.

### Choose a data source
Use the **Source** dropdown to switch between:
- **Browser** — queries `BrowserInteraction WHERE hasReplay = true`
- **Mobile** — queries `MobileSession`
- **Both** — queries both in parallel and merges results

### Set a time range
Use the **Time range** dropdown to query from the last 30 minutes up to 7 days.

### Configure columns
Click **Columns** to open the column selector. Choose from 25 attributes across 7 groups:

| Group | Attributes |
|---|---|
| Core | Session ID, App Name, Account, Source |
| Timing | Time, Duration |
| User & Device | Browser, Browser Version, OS, Device Type, Manufacturer, Model |
| Location | City, Country, Region |
| Navigation | Page URL, Previous URL |
| Activity | Errors, AJAX Calls, JS Errors, Interactions |
| Session Details | Interaction ID, Category, Trigger |

### Filter sessions
Type a NRQL WHERE expression in the filter bar and press **Enter** or click **Apply filter**:

```
appName = 'My App' AND countryCode = 'US'
errorCount > 0
deviceType = 'Mobile'
```

### Replay a session
Click the **▶ play button** on any row to open the session details modal. Click **Open Replay in New Relic** to launch the native session replay player in a new tab.

---

## Managing Multiple Accounts / Profiles

```bash
# List all profiles
nr1 profiles:list

# Serve with a specific profile
nr1 nerdpack:serve --profile <profile-name>

# Change the default profile
nr1 profiles:default --name <profile-name>

# Remove a profile
nr1 profiles:remove --name <profile-name>
```

> The serving profile must match the user logged into `one.newrelic.com`. The app itself can query any accounts that user has access to.

---

## Publishing to New Relic (optional)

To make the app available to all users in your account without needing `?nerdpacks=local`:

```bash
# Build for production
nr1 nerdpack:build --mode=prod

# Publish to New Relic
nr1 nerdpack:publish --profile my-profile

# Subscribe your account to the published nerdpack
nr1 nerdpack:subscribe --profile my-profile
```

---

## Requirements for Session Replay Data

- **Browser:** New Relic Browser Pro agent with Session Replay enabled
  → [Get started with Session Replay](https://docs.newrelic.com/docs/browser/browser-monitoring/browser-pro-features/session-replay/get-started/)
- **Mobile:** New Relic Mobile agent with session tracking enabled
- Sessions are retained for **8 days** by default

---

## License

MIT
