# ECMS backend

Express 5 REST API (ES modules, Joi validation, node-postgres). **Dimension tables only** for now; fact tables (tasks, booklets, expenses, ...) are added one by one later.

## Run

```text
cd backend
cp .env.example .env      # fill in HTTP_PORT (6300) and the PG_* settings
npm install
npm run dev               # or: npm start
```

Requires Node.js 20.11+ and a database built with `db/migrations/000_rebuild_all.sql`. The API connects as the **`elector`** role (CRUD only, granted by the schema scripts / migration 004).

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

All routes in the table below are already inserted into `nacl."Routes"` with POST / GET / PUT / DELETE in `nacl."Route_Methods"`, granted to the **Developer** role (`000_rebuild_all.sql`, migration `005`). The API does not check them yet.

## Auth

- `POST /REST/users/login` (public) `{ email, password }` → bare JWT `{ user_id, role_id }` in the `TOKEN_KEY` response header, `is_logged_in = true`.
- Every other route needs that token in the `TOKEN_KEY` request header (`src/utils/middlewares/auth.js`; public list in `middlewares/public_routes/`).
- `POST /REST/users/logout` → `is_logged_in = false`. `POST /REST/users/reset_password` `{ current_password, new_password }`.
- Users responses never include `password_hash` or `is_logged_in` (`users.scope.js`).

## Documents (MinIO)

- `POST /REST/documents` (form-data `file`), `GET /REST/documents[?id=]`, `GET /REST/documents/document_url?id=` (presigned link), `DELETE /REST/documents?id=`. See `notes/Documents API.md`.

## Not yet

- Role-permission checks (nacl."Role_Permissions").
- `users` routes in nacl."Routes" (needs a migration).
- Action logging (`nacl."Action_Logs"`).
- Until then, `POST /REST/areas` takes `created_by` in the body; later it comes from the JWT.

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
