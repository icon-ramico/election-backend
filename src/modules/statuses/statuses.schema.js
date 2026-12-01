import Joi from 'joi';
import { id, name, sortOrder, hexColor } from '../../utils/validators.js';

export const createBody = Joi.object({
  status_group_id: id.required(),
  name: name.required(),
  name_ar: name.required(),
  color: hexColor.required(),
  sort_order: sortOrder.default(0),
});
