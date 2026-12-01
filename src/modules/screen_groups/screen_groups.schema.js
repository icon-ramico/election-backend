import Joi from 'joi';
import { name, sortOrder } from '../../utils/validators.js';

export const createBody = Joi.object({
  name: name.required(),
  name_ar: name.required(),
  sort_order: sortOrder.default(0),
});
