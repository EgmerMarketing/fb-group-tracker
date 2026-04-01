# FB Group Tracker — Egmer Marketing

A lightweight Next.js dashboard for tracking Facebook group memberships and post activity.

## Features

- **Group status tracking** — Pending, Approved, Rejected with one-click updates
- **Post count tracking** — Log how many posts have been submitted to each group
- **Last posted date** — Auto-records when post count is updated
- **Filter by status or state** — Quickly find groups needing action
- **Dark theme** — Clean, no-frills UI built for daily use
- **No database** — Data stored in `data/groups.json` for simplicity

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Data

All group data lives in `data/groups.json`. You can edit it directly or use the dashboard UI.

### Group schema

```json
{
  "id": "1",
  "name": "Group Name",
  "url": "https://facebook.com/groups/...",
  "state": "Idaho",
  "city": "Coeur d'Alene",
  "status": "pending",
  "dateJoined": "2026-03-01",
  "postCount": 0,
  "lastPosted": null
}
```

**Status values:** `pending` | `approved` | `rejected`

## Usage

- **Approve / Reject** — Click the action buttons in the table row
- **Reset to pending** — Available when status is approved or rejected
- **Update post count** — Click the post count number to edit inline; last posted date updates automatically

## Deployment

Deploy to Vercel with one command:

```bash
npx vercel
```

Note: The JSON file write API (`/api/groups` PATCH) requires a persistent filesystem. On Vercel, consider migrating data storage to Vercel KV or a simple database when scaling beyond one user.

## Groups Tracked

23 groups across 12 states: Idaho, Utah, Oregon, California, Oklahoma, Kansas, Missouri, Tennessee, Kentucky, Iowa, Georgia.
