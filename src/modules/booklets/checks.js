import { statusesInGroup } from '../../utils/statuses.js';

// Work and custody statuses must come from their own groups. Returns an error text or null.
export async function checkStatuses(db, rows) {
  if (!(await statusesInGroup(db, rows.map(b => b.work_status_id), 'Booklet Work')))
    return 'work_status_id must be a Booklet Work status';
  if (!(await statusesInGroup(db, rows.map(b => b.custody_status_id), 'Booklet Custody')))
    return 'custody_status_id must be a Booklet Custody status';
  return null;
}
