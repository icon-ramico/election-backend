import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { signedUrl } from '../../utils/s3.js';

// GET /REST/documents/document_url?id=5   -> data: [{ id, url }] ([] when it does not exist)
// url = presigned MinIO link (expires after S3_LINK_EXPIRATION). The API never streams the file.
export default app => {
  app.get('/REST/documents/document_url', async (req, res) => {
    const { error, value } = idQuery.validate(req.query);
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { rows } = await pool.query(
      `SELECT id, path
       FROM documents."Documents"
       WHERE id = $1
         AND path IS NOT NULL`,
      [value.id]
    );

    if (rows.length === 0) return ok(res, 'Document', 'retrieved', []);

    const url = await signedUrl(rows[0].path);
    return ok(res, 'Document', 'retrieved', [{ id: rows[0].id, url }]);
  });
};
