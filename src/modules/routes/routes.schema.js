import Joi from 'joi';
import { snakeName } from '../../utils/validators.js';

export const createBody = Joi.object({
  name: snakeName.required(),
});
