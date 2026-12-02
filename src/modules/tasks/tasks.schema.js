import Joi from 'joi';
import { id, bulk, isoDate } from '../../utils/validators.js';

const task = {
  staff_id: id.required(),
  status_id: id.required(),
  title: Joi.string().trim().min(1).max(200).required(),
  details: Joi.string().trim().max(2000).allow(null, '').default(null),
  due_date: isoDate.allow(null).default(null),
};

export const createBody = bulk(Joi.object(task));
export const updateBody = Joi.object(task);
