import Joi from 'joi';
import { id, name } from '../../utils/validators.js';

// tlds: false — accept any domain ending (e.g. internal .test / .demo logins), not only the IANA list.
const email = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(254);
const password = Joi.string().min(8).max(72); // bcrypt only uses the first 72 bytes

export const createBody = Joi.object({
  role_id: id.required(),
  first_name: name.required(),
  last_name: name.required(),
  email: email.required(),
  password: password.required(),
});

// Full update. role_id is never accepted here (privilege escalation);
// the password is changed only through reset_password.
export const updateBody = Joi.object({
  first_name: name.required(),
  last_name: name.required(),
  email: email.required(),
});

export const loginBody = Joi.object({
  email: email.required(),
  password: Joi.string().max(72).required(),
});

export const resetPasswordBody = Joi.object({
  current_password: Joi.string().max(72).required(),
  new_password: password.required().invalid(Joi.ref('current_password')).messages({
    'any.invalid': '"new_password" must differ from "current_password"',
  }),
});
