import Joi from 'joi';
import { id, isoDate } from '../../utils/validators.js';

// Single-row create and full update share one shape.
export const body = Joi.object({
  user_id: id.required(),
  supervisor_id: id.allow(null).default(null),
  area_id: id.required(),
  status_id: id.required(),
  employee_no: Joi.string().trim().max(50).allow(null, '').default(null),
  assigned_on: isoDate.default(null),
});
