import { fail } from './respond.js';

// Unknown route.
export function notFound(req, res) {
  return fail(res, 404, 'Route not found.', 'Not found');
}

// Central error handler (Express 5 forwards rejected promises here).
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Invalid request.', 'Malformed JSON body');

  // multer (file uploads)
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') return fail(res, 413, 'File too large.', 'File exceeds S3_FILE_SIZE_LIMIT');
    return fail(res, 400, 'Invalid upload.', err.code === 'LIMIT_UNEXPECTED_FILE' ? 'Send one file in the "file" field' : err.message);
  }

  switch (err.code) {
    case '23505':
      return fail(res, 409, 'Already exists.', `Duplicate value (${err.constraint ?? 'unique'})`);
    case '23503':
      return fail(res, 409, 'Related record conflict.', `Foreign key ${err.constraint ?? 'violation'}`);
    case '23514':
      return fail(res, 400, 'Invalid value.', `Check ${err.constraint ?? 'constraint'} failed`);
    case '23502':
      return fail(res, 400, 'Missing value.', `${err.column ?? 'A column'} is required`);
    case '22P02':
    case '22003':
      return fail(res, 400, 'Invalid value.', 'Invalid input');
    default:
      console.error(err);
      return fail(res, 500, 'Server error.', 'Internal error');
  }
}
