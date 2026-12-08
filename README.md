# Campus AV & Equipment Loans

A Next.js web application that replaces Mohawk College's spreadsheet-based equipment loan process. Requesters submit and track loan requests without an account. The Equipment Coordinator approves or denies them, and Depot Staff record pickups and returns.

## Setup

Requires Node.js 20 or newer.

```bash
npm install
npm run setup
npm run dev
```

Then open http://localhost:3000.

`npm run setup` creates `loans.db` and seeds it with:

- two staff accounts (below)
- 8 pieces of equipment, based on the items in the original tracker spreadsheet
- 6 sample loan requests covering every status, including one overdue loan and one request that conflicts with an approved booking. Their dates are relative to the day setup runs.

Running `npm run setup` again resets the database to this starting state.

The `.env` file is included with a placeholder `NEXTAUTH_SECRET` for local testing.

## Test accounts

| Role | Email | Password |
|---|---|---|
| Coordinator | coordinator@test.com | password123 |
| Depot Staff | depot@test.com | password123 |

Requesters do not need an account.

## Pages

| Page | Who | Purpose |
|---|---|---|
| `/equipment` | Public | Equipment list (static, revalidated every 60 seconds) |
| `/request` | Public | Submit a loan request; returns a tracking code |
| `/status` and `/status/[code]` | Public | Look up a request's status and history by tracking code |
| `/coordinator` | Coordinator | Approve or deny pending requests (with conflict warnings); view overdue loans |
| `/coordinator/settings` | Coordinator | Turn the public equipment API on or off |
| `/depot` | Depot Staff | Mark approved requests as picked up, and picked-up requests as returned |
| `/login` | Staff | Staff login |

## Request lifecycle

`pending` → `approved` or `denied` (Coordinator) → `picked_up` → `returned` (Depot Staff)

Overdue loans (picked up but past their end date) are calculated, not stored as a status.

## Public API

Read-only endpoints for a future integration (e.g. a lobby display or kiosk). They return a `503` error when the Coordinator has disabled the API.

| Endpoint | Returns |
|---|---|
| `GET /api/equipment` | All equipment |
| `GET /api/equipment/search?category=Audio` | Equipment in one category (AV, Audio, Computers, Furniture, Power, Video). Returns all equipment if no category is given. |

## Built with

Next.js 16 (App Router), TypeScript, SQLite (`sqlite` / `sqlite3`), NextAuth (credentials login with bcrypt).