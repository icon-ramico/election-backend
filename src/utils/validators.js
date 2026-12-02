import Joi from 'joi';

// Shared Joi building blocks for module schemas.
export const id = Joi.number().integer().positive();
export const name = Joi.string().trim().min(1).max(100);
export const sortOrder = Joi.number().integer().min(0).max(32767);
export const hexColor = Joi.string().pattern(/^#[0-9A-Fa-f]{6}$/);
export const snakeName = Joi.string().trim().pattern(/^[a-z0-9_]+$/).max(100);
export const screenPath = Joi.string().trim().pattern(/^\/[a-z0-9/-]*$/);

// Jordan only: coordinates inside Jordan's bounding box.
export const latitude = Joi.number().min(29.1).max(33.4).precision(6);
export const longitude = Joi.number().min(34.9).max(39.4).precision(6);

// Bulk POST: always an array, 1-500 rows (.claude/commands/rest.md, "Bulk insert").
export const bulk = item => Joi.array().items(item).min(1).max(500);
export const isoDate = Joi.date().iso().raw(); // keeps 'YYYY-MM-DD' as sent
