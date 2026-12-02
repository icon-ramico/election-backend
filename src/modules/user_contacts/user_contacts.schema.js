import Joi from 'joi';
import { id, bulk } from '../../utils/validators.js';

export const userQuery = Joi.object({ user_id: id });
export const userQueryRequired = Joi.object({ user_id: id.required() });

// POST: the user's full contact list; replaces what exists.
export const replaceBody = Joi.object({
  user_id: id.required(),
  items: bulk(
    Joi.object({
      contact_type_id: id.required(),
      value: Joi.string().trim().min(1).max(254).required(),
      is_personal: Joi.boolean().default(false),
    })
  ).required(),
});
