import Joi from 'joi';
import { name } from '../../utils/validators.js';

export const createBody = Joi.object({
  name: name.required(),
});
