# Certification Tracker

A checklist for a company that is preparing for a certificate, for example an environmental one. The company adds a link to its evidence for each requirement, and a reviewer approves or rejects it.

**Built with:** TypeScript, React, Node.js, Express, SQLite

## Run it

You need Node.js 24 or newer.

```
cd server
npm install
npm start
```

In a second terminal:

```
cd web
npm install
npm run dev
```

Open http://localhost:5173. The database file is created on the first run, with five made-up requirements.

Run the tests from the `server` folder with `npm test`.

## The rules

- A requirement is Missing, In review or Approved.
- Sending evidence always moves it to In review, also when it was approved before. New evidence needs a new review.
- Only a requirement in review can be approved or rejected.
- Evidence must be an http or https link.

## How it is built

| Part | Job |
| --- | --- |
| `server/src/app.ts` | The API routes, and one place that turns errors into HTTP answers |
| `server/src/requirements.ts` | The rules. It knows nothing about HTTP. |
| `server/src/database.ts` | Creates and fills the SQLite table |
| `web/src/App.tsx` | Loads the checklist and shows it by category |
| `web/src/RequirementCard.tsx` | One requirement with its form and buttons |

## Choices worth explaining

- **`createApp` builds the app but does not start it.** Each test starts its own copy with an empty in-memory database.
- **The server checks every rule again.** The page hides the Approve button when it makes no sense, but anyone can call the API directly.
- **Only http and https links are accepted.** A `javascript:` link would run code when somebody clicks it.
- **`?` in the SQL.** Values are never glued into the query text, which prevents SQL injection.

## Ideas for later

- Separate logins for the company and the reviewer
- File uploads instead of links
