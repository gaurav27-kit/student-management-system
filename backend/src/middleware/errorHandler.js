import { ZodError } from 'zod';

/**
 * Handles requests to undefined API routes.
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Extracts a human-readable unique constraint message from Prisma P2002 errors.
 */
const getDuplicateFieldMessage = (target) => {
  const targetText = Array.isArray(target) ? target.join(',').toLowerCase() : String(target || '').toLowerCase();

  if (targetText.includes('auth_users_email')) {
    return {
      field: 'email',
      message: 'An account with this email already exists',
    };
  }

  if (targetText.includes('email')) {
    return {
      field: 'email',
      message: 'A student with this email already exists',
    };
  }

  if (targetText.includes('roll_number') || targetText.includes('rollnumber')) {
    return {
      field: 'rollNumber',
      message: 'A student with this roll number already exists',
    };
  }

  return {
    field: null,
    message: 'A student with these unique details already exists',
  };
};

/**
 * Centralized Express error-handling middleware.
 */
export const errorHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body',
    });
  }

  if (err?.code === 'P2002') {
    const duplicate = getDuplicateFieldMessage(err.meta?.target);
    return res.status(409).json({
      success: false,
      message: duplicate.message,
      errors: duplicate.field
        ? [{ field: duplicate.field, message: duplicate.message }]
        : undefined,
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Student not found',
    });
  }

  const statusCode = err?.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Server error:', err);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal server error' : err.message,
  });
};
