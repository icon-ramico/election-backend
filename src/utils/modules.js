// Every module registers its own routes. Add a new module here (one line) to enable it.
import screenGroups from '../modules/screen_groups/index.js';
import screens from '../modules/screens/index.js';
import roles from '../modules/roles/index.js';
import contactTypes from '../modules/contact_types/index.js';
import routes from '../modules/routes/index.js';
import statusGroups from '../modules/status_groups/index.js';
import statuses from '../modules/statuses/index.js';
import allocationTypes from '../modules/allocation_types/index.js';
import areas from '../modules/areas/index.js';
import users from '../modules/users/index.js';
import documents from '../modules/documents/index.js';
import userContacts from '../modules/user_contacts/index.js';
import tasks from '../modules/tasks/index.js';
import booklets from '../modules/booklets/index.js';
import bookletMovements from '../modules/booklet_movements/index.js';
import staff from '../modules/staff/index.js';
import allocations from '../modules/allocations/index.js';
import expenses from '../modules/expenses/index.js';
import electionDayReports from '../modules/election_day_reports/index.js';
import incidents from '../modules/incidents/index.js';
import actionLogs from '../modules/action_logs/index.js';
import userLogins from '../modules/user_logins/index.js';

const modules = [
  screenGroups,
  screens,
  roles,
  contactTypes,
  routes,
  statusGroups,
  statuses,
  allocationTypes,
  areas,
  users,
  documents,
  userContacts,
  tasks,
  booklets,
  bookletMovements,
  staff,
  allocations,
  expenses,
  electionDayReports,
  incidents,
  actionLogs,
  userLogins,
];

export function registerModules(app) {
  for (const register of modules) register(app);
}
