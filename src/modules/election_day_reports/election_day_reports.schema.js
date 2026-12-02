import Joi from 'joi';
import { id } from '../../utils/validators.js';

// Single-row create and full update share one shape.
export const body = Joi.object({
  staff_id: id.required(),
  area_id: id.required(),
  status_id: id.required(),
  started_at: Joi.date().iso().raw().allow(null).default(null),
  ended_at: Joi.date().iso().raw().allow(null).default(null),
  needs: Joi.string().trim().max(1000).allow(null, '').default(null),
  notes: Joi.string().trim().max(2000).allow(null, '').default(null),
});
// ended_at >= started_at is enforced by the DB check (CK_Ended_At_After_Started_At -> 400).
