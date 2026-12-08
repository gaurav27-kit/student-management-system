import prisma from '../config/db.js';
import {
  createStudentSchema,
  studentIdParamSchema,
  studentQuerySchema,
  updateStudentSchema,
} from '../validators/studentValidator.js';

/**
 * GET /api/students
 * Lists students with optional search, department, and status filters.
 */
export const getAllStudents = async (req, res, next) => {
  try {
    const { search, department, status } = studentQuerySchema.parse(req.query);

    const where = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { rollNumber: { contains: search } },
      ];
    }

    if (department && department !== 'All') {
      where.department = department;
    }

    if (status && status !== 'All') {
      where.status = status;
    }

    const students = await prisma.student.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students/:id
 * Fetches a single student by UUID.
 */
export const getStudentById = async (req, res, next) => {
  try {
    const { id } = studentIdParamSchema.parse(req.params);

    const student = await prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/students
 * Creates a new student record.
 */
export const createStudent = async (req, res, next) => {
  try {
    const data = createStudentSchema.parse(req.body);

    const student = await prisma.student.create({
      data,
    });

    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/students/:id
 * Updates an existing student record.
 */
export const updateStudent = async (req, res, next) => {
  try {
    const { id } = studentIdParamSchema.parse(req.params);
    const data = updateStudentSchema.parse(req.body);

    const updatedStudent = await prisma.student.update({
      where: { id },
      data,
    });

    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/students/:id
 * Deletes a student record by UUID.
 */
export const deleteStudent = async (req, res, next) => {
  try {
    const { id } = studentIdParamSchema.parse(req.params);

    await prisma.student.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};
