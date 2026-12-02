import Joi from 'joi';

// Shared filters for the log routes. Dates are YYYY-MM-DD (Asia/Amman); "to" is inclusive.
// Paging: newest first; pass before_id = the last id you received to get the next page.
const base = {
  user_id: Joi.number().integer().positive(),
  from: Joi.date().iso(),
  to: Joi.date().iso(),
  before_id: Joi.number().integer().positive(),
  limit: Joi.number().integer().min(1).max(500).default(100),
};
export const userLoginsQuery = Joi.object(base);
export const actionLogsQuery = Joi.object({
  ...base,
  route: Joi.string().trim().lowercase().max(100),
  method: Joi.string().trim().uppercase().valid('GET', 'POST', 'PUT', 'PATCH', 'DELETE'),
  status: Joi.alternatives(Joi.number().integer().min(100).max(599), Joi.string().valid('errors', 'ok')),
});
export const day = (d) => (d ? d.toISOString().slice(0, 10) : null);
