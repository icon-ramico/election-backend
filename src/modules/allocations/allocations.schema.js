import Joi from 'joi';
import { id } from '../../utils/validators.js';

// Single-row create and full update share one shape.
export const body = Joi.object({
  staff_id: id.required(),
  allocation_type_id: id.required(),
  amount: Joi.number().strict().positive().precision(3).max(999999999.999).required(), // JOD: max 3 decimals, never rounded
});
