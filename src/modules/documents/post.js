import path from 'node:path';
import multer from 'multer';
import mime from 'mime-types';
import { pool } from '../../utils/db.js';
import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { putObject, fileSizeLimit } from '../../utils/s3.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: fileSizeLimit, files: 1 } });

// Today's date in Asia/Amman as [YYYY, MM, DD] (formatToParts: no dependence on a locale's layout).
function ammanDate() {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date());
  const get = type => parts.find(p => p.type === type).value;
  return [get('year'), get('month'), get('day')];
}

// POST /REST/documents   multipart/form-data, one file in the field "file"
// Key in S3_BUCKET: YYYY/MM/DD/<id><ext>. If the upload fails, no record is kept.
export default app => {
  app.post('/REST/documents', upload.single('file'), async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);
    if (!req.file) return fail(res, 400, 'Invalid request.', 'Send one file in the "file" field');

    let ext = path.extname(req.file.originalname).toLowerCase();
    if (!/^\.[a-z0-9]{1,10}$/.test(ext)) {
      const guessed = mime.extension(req.file.mimetype);
      if (!guessed) return fail(res, 400, 'Invalid file.', 'Unknown file extension');
      ext = `.${guessed}`;
    }

    const contentType = mime.lookup(ext) || req.file.mimetype;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const inserted = await client.query(
        `INSERT INTO documents."Documents" (ext, created_by)
         VALUES ($1, $2)
         RETURNING id`,
        [ext, req.user.user_id]
      );

      const { id } = inserted.rows[0];
      const [y, m, d] = ammanDate();
      const key = `${y}/${m}/${d}/${id}${ext}`;

      await putObject(key, req.file.buffer, contentType);

      const { rows } = await client.query(
        `UPDATE documents."Documents"
         SET path = $1
         WHERE id = $2
         RETURNING id, ext, path, created_by, created_at`,
        [key, id]
      );

      await client.query('COMMIT');
      return ok(res, 'Document', 'uploaded', rows, 201);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  });
};
