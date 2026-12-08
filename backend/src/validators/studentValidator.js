import { z } from 'zod';

export const GENDER_VALUES = ['Male', 'Female', 'Other'];
export const STATUS_VALUES = ['Active', 'Inactive', 'Graduated', 'Suspended'];

const parseDateField = (label) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .refine((value) => !Number.isNaN(Date.parse(value)), {
      message: `${label} must be a valid date`,
    })
    .transform((value) => new Date(value));

const studentFieldsSchema = z.object({
  fullName: z
    .string({ required_error: 'Full name is required' })
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(120, 'Full name must be at most 120 characters'),
  email: z
    .string({ required_error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address')
    .max(150, 'Email must be at most 150 characters'),
  phoneNumber: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .min(7, 'Phone number must be at least 7 characters')
    .max(20, 'Phone number must be at most 20 characters')
    .regex(/^[+\d\s()-]+$/, 'Phone number contains invalid characters'),
  rollNumber: z
    .string({ required_error: 'Roll number is required' })
    .trim()
    .min(2, 'Roll number must be at least 2 characters')
    .max(50, 'Roll number must be at most 50 characters'),
  gender: z.enum(GENDER_VALUES, {
    errorMap: () => ({ message: 'Gender must be Male, Female, or Other' }),
  }),
  dateOfBirth: parseDateField('Date of birth').refine(
    (date) => date <= new Date(),
    { message: 'Date of birth cannot be in the future' }
  ),
  department: z
    .string({ required_error: 'Department is required' })
    .trim()
    .min(2, 'Department must be at least 2 characters')
    .max(100, 'Department must be at most 100 characters'),
  course: z
    .string({ required_error: 'Course is required' })
    .trim()
    .min(2, 'Course must be at least 2 characters')
    .max(100, 'Course must be at most 100 characters'),
  yearSemester: z
    .string({ required_error: 'Year/Semester is required' })
    .trim()
    .min(1, 'Year/Semester is required')
    .max(50, 'Year/Semester must be at most 50 characters'),
  address: z
    .string({ required_error: 'Address is required' })
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(1000, 'Address must be at most 1000 characters'),
  admissionDate: parseDateField('Admission date'),
  status: z
    .enum(STATUS_VALUES, {
      errorMap: () => ({
        message: 'Status must be Active, Inactive, Graduated, or Suspended',
      }),
    })
    .optional()
    .default('Active'),
});

export const createStudentSchema = studentFieldsSchema;

export const updateStudentSchema = studentFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const studentIdParamSchema = z.object({
  id: z.string().uuid('Invalid student ID format'),
});

export const studentQuerySchema = z.object({
  search: z.string().trim().optional(),
  department: z.string().trim().optional(),
  status: z
    .union([z.enum(STATUS_VALUES), z.literal(''), z.literal('All')])
    .optional(),
});
