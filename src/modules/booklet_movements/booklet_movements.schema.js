import Joi from 'joi';
import { id, bulk } from '../../utils/validators.js';

export const movementTypes = ['Register', 'Hand over', 'Return', 'Close'];

export const listQuery = Joi.object({ id, booklet_id: id }).oxor('id', 'booklet_id');

// to_staff_id is required for 'Hand over' and must be empty otherwise.
// A booklet may appear once per batch.
export const createBody = bulk(
  Joi.object({
    booklet_id: id.required(),
    movement_type: Joi.string().valid(...movementTypes).required(),
    to_staff_id: Joi.when('movement_type', {
      is: 'Hand over',
      then: id.required(),
      otherwise: Joi.valid(null).default(null),
    }),
    document_id: id.allow(null).default(null),
  })
).unique('booklet_id');
