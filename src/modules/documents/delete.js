import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { idQuery } from '../../utils/queries.js';
import { deleteObject } from '../../utils/s3.js';

// DELETE /REST/documents?id=5   -> data: [{ id }]
// Deletes the record and its file. A file already missing in S3 is ignored.
// A document still used by an expense/incident/movement -> 409 (FK), nothing deleted.
export default app => {
  app.delete('/REST/documents', async (req, res) => {
    const q = idQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const { rows } = await client.query(
        `DELETE FROM documents."Documents"
         WHERE id = $1
         RETURNING id, path`,
        [q.value.id]
      );

      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return fail(res, 404, 'Document not found.', 'Not found');
      }

      if (rows[0].path) await deleteObject(rows[0].path);

      await client.query('COMMIT');
      return ok(res, 'Document', 'deleted', [{ id: rows[0].id }]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });
};
