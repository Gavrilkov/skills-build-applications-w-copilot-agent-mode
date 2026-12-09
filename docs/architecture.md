# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

These decisions define the implementation sequence and contract boundaries.

- Presentation tier decision: Keep the four capability pages as React route components and use the shared API client for relative `/api` requests through the Vite proxy. Each page will expose accessible loading, error, empty, and populated states; it will not call the database or duplicate API URL configuration.
- Logic tier decision: Keep HTTP concerns and status codes in the Express routes, with validation and capability behavior in `octofitService`. Return deliberate 4xx responses for invalid or unknown input rather than leaking Mongoose cast errors. Authentication remains out of scope.
- Data tier decision: Define required fields, references, and defaults in the Mongoose models. Keep the seed script idempotent and non-destructive so it updates its fixtures without deleting unrelated records.
- Activity tracking approach: Validate the request shape, activity type, positive minutes, and well-formed IDs for an existing user and team before writing. Store the user, team, type, and minutes; calculate points on the server from the validated activity duration and set `occurredAt` when creating the record.
- Team management approach: Reject a missing or blank name with `400`, preserve the submitted name and mascot, and persist the supplied members (defaulting to an empty list when omitted).
- Leaderboard approach: Sum activity points by team, include teams with no activities at zero points, sort highest total first, and assign 1-based ranks.
- Workout suggestions approach: Find the user by normalized email and use their fitness goal and recent activities to rank relevant workouts. Return a reason with recommendations and a deliberate 4xx response when the user does not exist.

## Test plan

Contract-test baseline run on 2026-12-09:

- `npm run test:data --prefix octofit-tracker/backend` — 4 failed, 1 passed. Failures indicate missing required-field validation in the user, team, activity, and workout models; the idempotent seed test passed.
- `npm run test:api --prefix octofit-tracker/backend` — 4 failed. Failures indicate that invalid activity and nameless-team requests return `501` rather than `400`, the leaderboard does not return ranked totals, and the first workout suggestion does not match the user's goal/activity.
- `npm test --prefix octofit-tracker/frontend` — 15 failed. Failures cover populated rendering and the workout request, plus loading, empty, and API-error states on all four routes.

Build checks have not been run yet:

- `npm run build --prefix octofit-tracker/backend` — run after the backend changes; failures indicate TypeScript compilation errors.
- `npm run build --prefix octofit-tracker/frontend` — run after the presentation changes; failures indicate TypeScript or Vite build errors.
