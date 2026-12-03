# ECMS backend

Express 5 REST API (ES modules, Joi validation, node-postgres): lookups, users and auth, documents, field operations (staff, tasks, booklets, allocations, expenses, election day, incidents) and logs.

## Run

```text
cd backend
cp .env.example .env      # fill in HTTP_PORT (6300) and the PG_* settings
npm install
npm run dev               # or: npm start
```

Requires Node.js 20.11+ and a database built with `000_rebuild_all.sql`. The database scripts (schemas, migrations, seed) are **not in this repo**: they are kept in the project workspace (`db/`), outside both repos. The API connects as the **`elector`** role (CRUD only, granted by the schema scripts / migration 004).

## Structure

```text
src/
  server.js              start-up + the /rest listen block (prints the route table)
  utils/                 drives the app
    app.js               createApp(): settings, JSON parser, modules, 404 + error handler
    modules.js           list of modules to register (one import per module)
    queries.js           shared query-string schemas (none / optional id / required id)
    db.js                pg Pool (PG_HOST, PG_USER, ... from .env)
    respond.js           ok() / fail() response envelopes
    errors.js            404 + central error handler (pg error codes → 400/409)
    validators.js        shared Joi building blocks (ids, names, colors, Jordan coordinates)
  modules/<module>/      one directory per table
    <module>.schema.js   its Joi body schemas
    get.js               SELECT  (all rows, or one with ?id=)
    post.js              INSERT ... RETURNING
    put.js               UPDATE ... WHERE id = ... RETURNING
    delete.js            DELETE ... WHERE id = ... RETURNING id
    index.js             registers the four method files
```

Add a module: copy a module directory, change the SQL in its four method files and `<name>.schema.js`, add one line to `src/utils/modules.js`, and register its route + methods in the database (new migration).

## Conventions (from `/rest`)

- Paths start with `/REST/` and are case-sensitive; resources are snake_case.
- Ids go in the query string, never in the path: `GET /REST/areas?id=3`.
- `GET`/`DELETE` read only `req.query`; `POST`/`PUT` take a JSON body.
- Every response is an envelope; `data` is always an array:
  - success: `{ success: true, row_count, message, data }`
  - failure: `{ success: false, message, Error }` (400 invalid, 404 not found, 409 conflict, 500 server)
- `GET` without `id` returns all rows; `GET ?id=` with an unknown id returns an empty array (200, no error); `PUT ?id=` is a full update (send every editable field); `DELETE ?id=` returns `[{ id }]`.
- Every SQL statement is written out in its method file, with `$1, $2...` parameters (never string-built from input).

## Routes in the database

Every route below is in `nacl."Routes"` with its methods in `nacl."Route_Methods"`, granted per role in `nacl."Role_Permissions"` (migrations 005–015). `checkPermission` enforces them (403 otherwise), and `nacl."Roles".data_scope` limits rows to `all` / `team` / `own`.

## Auth

- `POST /REST/users/login` (public) `{ email, password }` → bare JWT `{ user_id, role_id }` in the `TOKEN_KEY` response header, `is_logged_in = true`.
- Every other route needs that token in the `TOKEN_KEY` request header (`src/utils/middlewares/auth.js`; public list in `middlewares/public_routes/`).
- `POST /REST/users/logout` → `is_logged_in = false`. `POST /REST/users/reset_password` `{ current_password, new_password }`.
- Users responses never include `password_hash` or `is_logged_in` (`users.scope.js`).

## Documents (MinIO)

- `POST /REST/documents` (form-data `file`), `GET /REST/documents[?id=]`, `GET /REST/documents/document_url?id=` (presigned link), `DELETE /REST/documents?id=`. See `notes/Documents API.md`.

## Logging

- Every request with a valid token writes one row to `nacl."Action_Logs"` (passwords, tokens and secrets masked); a successful login writes `nacl."User_Logins"`.
- Read them with `GET /REST/action_logs` and `GET /REST/user_logins` (Developer, System Admin).

## Known gaps

- `POST /REST/areas` still takes `created_by` in the body instead of reading it from the token.

## Routes

| Path                     | POST | GET | PUT | DELETE | PATCH |
|--------------------------|------|-----|-----|--------|-------|
| /REST/allocation_types   | ✓    | ✓   | ✓   | ✓      |       |
| /REST/areas              | ✓    | ✓   | ✓   | ✓      |       |
| /REST/contact_types      | ✓    | ✓   | ✓   | ✓      |       |
| /REST/roles              | ✓    | ✓   | ✓   | ✓      |       |
| /REST/routes             | ✓    | ✓   | ✓   | ✓      |       |
| /REST/screen_groups      | ✓    | ✓   | ✓   | ✓      |       |
| /REST/screens            | ✓    | ✓   | ✓   | ✓      |       |
| /REST/status_groups      | ✓    | ✓   | ✓   | ✓      |       |
| /REST/statuses           | ✓    | ✓   | ✓   | ✓      |       |
| /REST/users              | ✓    | ✓   | ✓   | ✓      |       |
| /REST/users/login        | ✓ (public) |  |   |        |       |
| /REST/users/logout       | ✓    |     |     |        |       |
| /REST/users/reset_password | ✓  |     |     |        |       |
| /REST/user_contacts      | ✓ (bulk replace) | ✓ |  | ✓ |      |
| /REST/documents          | ✓    | ✓   |     | ✓      |       |
| /REST/documents/document_url |  | ✓   |     |        |       |
| /REST/staff              | ✓    | ✓   | ✓   | ✓      |       |
| /REST/allocations        | ✓    | ✓   | ✓   | ✓      |       |
| /REST/expenses           | ✓    | ✓   | ✓   | ✓      |       |
| /REST/tasks              | ✓ (bulk) | ✓ | ✓ | ✓      |       |
| /REST/booklets           | ✓ (bulk) | ✓ | ✓ | ✓      |       |
| /REST/booklet_movements  | ✓ (bulk) | ✓ |   |        |       |
| /REST/election_day_reports | ✓  | ✓   | ✓   | ✓      |       |
| /REST/incidents          | ✓    | ✓   | ✓   | ✓      | ✓ (resolve) |
| /REST/action_logs        |      | ✓   |     |        |       |
| /REST/user_logins        |      | ✓   |     |        |       |
