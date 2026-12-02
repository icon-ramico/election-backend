import Joi from 'joi';
import { id } from '../../utils/validators.js';

// Single-row create and full update share one shape.
export const body = Joi.object({
  staff_id: id.required(),
  document_id: id.allow(null).default(null),
  status_id: id.required(),
  description: Joi.string().trim().min(1).max(2000).required(),
});
