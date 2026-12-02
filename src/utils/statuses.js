// A status's group is checked in the REST API, not the DB (notes/Database Plan.md).
// True when every id in ids belongs to the status group named groupName.
export async function statusesInGroup(db, ids, groupName) {
  const unique = [...new Set(ids)];
  const { rows } = await db.query(
    `SELECT count(*)::int AS n
     FROM campaign."Statuses" s
     JOIN campaign."Status_Groups" g ON g.id = s.status_group_id
     WHERE s.id = ANY($1::int2[])
       AND lower(g.name) = lower($2)`,
    [unique, groupName]
  );
  return rows[0].n === unique.length;
}
