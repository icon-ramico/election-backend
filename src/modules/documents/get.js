import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { listQuery } from '../../utils/queries.js';

// GET /REST/documents        all records
// GET /REST/documents?id=5   one record ([] when it does not exist)
// Records only — the file link comes from GET /REST/documents/document_url?id=
export default app => {
  app.get('/REST/documents', async (req, res) => {
    const { error, value } = listQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = value.id
      ? await pool.query(
          `SELECT id, ext, path, created_by, created_at
           FROM documents."Documents"
           WHERE id = $1`,
          [value.id]
        )
      : await pool.query(
          `SELECT id, ext, path, created_by, created_at
           FROM documents."Documents"
           ORDER BY id`
        );

    return ok(res, 'Document', 'retrieved', rows);
  });
};
