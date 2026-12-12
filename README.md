# MealMind backend

## Run

Install the root dependencies, then run `npm start`. The API listens on port
`3001` by default. Set `PORT` to change it and `MEALMIND_DB_PATH` to select a
different SQLite database file.

## Configuration

Set `CORS_ORIGINS` to a comma-separated list of exact frontend origins, for
example `https://mealmind.example.com`. In production, no browser origins are
allowed unless explicitly configured. Development defaults allow the Create
React App origins at `localhost:3000` and `127.0.0.1:3000`.

When deployed behind a trusted reverse proxy, set `TRUST_PROXY_HOPS` to the
number of trusted proxy hops so request IP-based rate limits use the client
address. Leave it unset when the API is directly reachable.

## Authentication endpoints

- `POST /api/signup` and `POST /api/login` create accounts and sessions.
- `POST /api/logout` revokes the current bearer-token session.
- `DELETE /api/sessions` revokes all other sessions for the authenticated user.
- `PUT /api/account/password` changes a password after verifying the current
  password and revokes other sessions.
- `DELETE /api/account` deletes the authenticated account and its related data
  after verifying the password.

Sessions expire after seven days. Authentication endpoints are rate limited;
API write operations have a separate in-process rate limit. Multi-instance
deployments should use a shared rate-limit store. Password changes require the
current password. A forgotten-password recovery flow is not available because
accounts do not have a verified email address or another recovery channel.

Run backend tests with `npm test`.
