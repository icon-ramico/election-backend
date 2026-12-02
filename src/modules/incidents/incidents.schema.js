import Joi from 'joi';
import { id } from '../../utils/validators.js';

// Single-row create and full update share one shape.
export const body = Joi.object({
  staff_id: id.required(),
  document_id: id.allow(null).default(null),
  status_id: id.required(),
  description: Joi.string().trim().min(1).max(2000).required(),
});

// PATCH (resolve): only the note; status, resolved_by and resolved_at are set by the API.
export const resolveBody = Joi.object({
  resolution: Joi.string().trim().min(1).max(2000).required(),
});
