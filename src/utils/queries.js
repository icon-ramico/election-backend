import Joi from 'joi';

// Query-string schemas shared by every module (ids travel in the query, never in the path).
export const noQuery = Joi.object({});
export const listQuery = Joi.object({ id: Joi.number().integer().positive() });
export const idQuery = Joi.object({ id: Joi.number().integer().positive().required() });
