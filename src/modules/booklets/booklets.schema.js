import Joi from 'joi';
import { id, bulk } from '../../utils/validators.js';

const booklet = {
  staff_id: id.allow(null).default(null),
  work_status_id: id.required(),
  custody_status_id: id.required(),
  booklet_no: Joi.string().trim().min(1).max(50).required(),
  pages_count: Joi.number().integer().min(1).max(32767).required(),
};

export const createBody = bulk(Joi.object(booklet));
export const updateBody = Joi.object(booklet);
