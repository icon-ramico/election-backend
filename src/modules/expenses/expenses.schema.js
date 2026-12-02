import Joi from 'joi';
import { id } from '../../utils/validators.js';

// Single-row create and full update share one shape.
export const body = Joi.object({
  allocation_id: id.required(),
  document_id: id.allow(null).default(null),
  status_id: id.required(),
  amount: Joi.number().strict().positive().precision(3).max(999999999.999).required(), // JOD: max 3 decimals, never rounded
  description: Joi.string().trim().max(1000).allow(null, '').default(null),
});
