import { ok, fail } from '../../utils/respond.js';
import { noQuery } from '../../utils/queries.js';
import { withTransaction } from '../../utils/transaction.js';
import { replaceBody } from './user_contacts.schema.js';

// POST /REST/user_contacts   body: { user_id, items: [{ contact_type_id, value, is_personal }] }
// Bulk, parent id = user_id: deletes the user's existing contacts, then inserts the list (one transaction).
export default app => {
  app.post('/REST/user_contacts', async (req, res) => {
    const q = noQuery.validate(req.query);
    if (q.error) return fail(res, 400, 'Invalid request.', q.error.message);

    const { error, value } = replaceBody.validate(req.body ?? {});
    if (error) return fail(res, 400, 'Invalid request.', error.message);

    const { user_id, items } = value;

    const rows = await withTransaction(async db => {
      await db.query(
        `DELETE FROM nacl."User_Contacts"
         WHERE user_id = $1`,
        [user_id]
      );

      const inserted = await db.query(
        `INSERT INTO nacl."User_Contacts" (user_id, contact_type_id, value, is_personal)
         SELECT $1, t.contact_type_id, t.value, t.is_personal
         FROM unnest($2::int2[], $3::text[], $4::boolean[]) AS t(contact_type_id, value, is_personal)
         RETURNING id, user_id, contact_type_id, value, is_personal`,
        [user_id, items.map(i => i.contact_type_id), items.map(i => i.value), items.map(i => i.is_personal)]
      );
      return inserted.rows;
    });

    return ok(res, 'User contact', 'saved', rows, 201);
  });
};
