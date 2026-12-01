import pluralize from 'pluralize';

// Success envelope: data is always an array, row_count = data.length.
export function ok(res, entity, action, rows, status = 200) {
  return res.status(status).json({
    success: true,
    row_count: rows.length,
    message: `${pluralize(entity, rows.length)} ${action} successfully.`,
    data: rows,
  });
}

// Failure envelope: short message + detail in Error (capital E). Never stack traces or SQL.
export function fail(res, status, message, error) {
  return res.status(status).json({ success: false, message, Error: error });
}
