import Joi from 'joi';
import { id, name, sortOrder, screenPath } from '../../utils/validators.js';

export const createBody = Joi.object({
  screen_group_id: id.required(),
  name: name.required(),
  name_ar: name.required(),
  path: screenPath.required(),
  sort_order: sortOrder.default(0),
});
