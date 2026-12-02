// Id of a status in the Incident group by its English name ('Open' | 'Resolved').
export async function incidentStatusId(db, name) {
  const { rows } = await db.query(
    `SELECT s.id FROM campaign."Statuses" s
     JOIN campaign."Status_Groups" g ON g.id = s.status_group_id
     WHERE lower(g.name) = 'incident' AND lower(s.name) = lower($1)`, [name]);
  return rows[0]?.id ?? null;
}
