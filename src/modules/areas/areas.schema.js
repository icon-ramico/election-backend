import Joi from 'joi';
import { id, name, latitude, longitude } from '../../utils/validators.js';

const fields = {
  name: name.required(),
  name_ar: name.required(),
  latitude: latitude.allow(null).default(null),
  longitude: longitude.allow(null).default(null),
};

// created_by comes from the body until login/JWT exists; then it will come from the token.
export const createBody = Joi.object({ ...fields, created_by: id.required() });
export const updateBody = Joi.object(fields);
