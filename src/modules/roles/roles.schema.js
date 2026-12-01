import Joi from 'joi';
import { id, name } from '../../utils/validators.js';

export const createBody = Joi.object({
  screen_id: id.allow(null).default(null), // null/omitted = the Overview screen
  name: name.required(),
  name_ar: name.required(),
});
