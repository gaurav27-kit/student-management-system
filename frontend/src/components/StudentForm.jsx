import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Save } from 'lucide-react';
import AlertBanner from './AlertBanner';
import {
  DEPARTMENT_SUGGESTIONS,
  GENDER_OPTIONS,
  STATUS_OPTIONS,
  toInputDate,
} from '../constants/studentOptions';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phoneNumber: '',
  rollNumber: '',
  gender: 'Male',
  dateOfBirth: '',
  department: '',
  course: '',
  yearSemester: '',
  address: '',
  admissionDate: new Date().toISOString().slice(0, 10),
  status: 'Active',
};

const validateStudentForm = (values) => {
  const errors = {};

  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!/^[+\d\s()-]{7,20}$/.test(values.phoneNumber.trim())) {
    errors.phoneNumber = 'Enter a valid phone number (7–20 characters).';
  }
  if (!values.rollNumber.trim() || values.rollNumber.trim().length < 2) {
    errors.rollNumber = 'Roll number must be at least 2 characters.';
  }
  if (!values.dateOfBirth) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else if (new Date(values.dateOfBirth) > new Date()) {
    errors.dateOfBirth = 'Date of birth cannot be in the future.';
  }
  if (!values.department.trim() || values.department.trim().length < 2) {
    errors.department = 'Department is required.';
  }
  if (!values.course.trim() || values.course.trim().length < 2) {
    errors.course = 'Course is required.';
  }
  if (!values.yearSemester.trim()) {
    errors.yearSemester = 'Year/Semester is required.';
  }
  if (!values.admissionDate) {
    errors.admissionDate = 'Admission date is required.';
  }
  if (!values.address.trim() || values.address.trim().length < 5) {
    errors.address = 'Address must be at least 5 characters.';
  }

  return errors;
};

const inputClassName = (hasError) =>
  `mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
      : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20'
  }`;

function StudentForm({
  initialValues,
  onSubmit,
  isSubmitting = false,
  submitError = '',
  serverErrors = {},
  submitLabel = 'Save Student',
  cancelTo = '/students',
}) {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [clientErrors, setClientErrors] = useState({});

  useEffect(() => {
    if (initialValues) {
      setFormData({
        fullName: initialValues.fullName || '',
        email: initialValues.email || '',
        phoneNumber: initialValues.phoneNumber || '',
        rollNumber: initialValues.rollNumber || '',
        gender: initialValues.gender || 'Male',
        dateOfBirth: toInputDate(initialValues.dateOfBirth),
        department: initialValues.department || '',
        course: initialValues.course || '',
        yearSemester: initialValues.yearSemester || '',
        address: initialValues.address || '',
        admissionDate: toInputDate(initialValues.admissionDate),
        status: initialValues.status || 'Active',
      });
    }
  }, [initialValues]);

  const mergedErrors = { ...serverErrors, ...clientErrors };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (clientErrors[name]) {
      setClientErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setClientErrors(validationErrors);
      return;
    }
    setClientErrors({});
    onSubmit({
      ...formData,
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      phoneNumber: formData.phoneNumber.trim(),
      rollNumber: formData.rollNumber.trim(),
      department: formData.department.trim(),
      course: formData.course.trim(),
      yearSemester: formData.yearSemester.trim(),
      address: formData.address.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {submitError && (
        <AlertBanner variant="error" title="Unable to save student" message={submitError} />
      )}

      {/* Personal Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 border-b border-slate-100 pb-4">
          <h2 className="text-base font-semibold text-slate-900">Personal Information</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Student identity, contact details, and residential address.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Aarav Sharma"
              className={inputClassName(mergedErrors.fullName)}
            />
            {mergedErrors.fullName && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.fullName}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="e.g. aarav@university.edu"
              className={inputClassName(mergedErrors.email)}
            />
            {mergedErrors.email && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-medium text-slate-700">
              Phone Number <span className="text-rose-500">*</span>
            </label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              value={formData.phoneNumber}
              onChange={handleChange}
              placeholder="e.g. +91 9876543210"
              className={inputClassName(mergedErrors.phoneNumber)}
            />
            {mergedErrors.phoneNumber && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.phoneNumber}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-slate-700">
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClassName(mergedErrors.gender)}
              >
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {mergedErrors.gender && (
                <p className="mt-1 text-xs text-rose-600">{mergedErrors.gender}</p>
              )}
            </div>

            <div>
              <label htmlFor="dateOfBirth" className="block text-sm font-medium text-slate-700">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
                className={inputClassName(mergedErrors.dateOfBirth)}
              />
              {mergedErrors.dateOfBirth && (
                <p className="mt-1 text-xs text-rose-600">{mergedErrors.dateOfBirth}</p>
              )}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="address" className="block text-sm font-medium text-slate-700">
              Address <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="address"
              name="address"
              rows={3}
              value={formData.address}
              onChange={handleChange}
              placeholder="Street, City, State, Postal Code"
              className={inputClassName(mergedErrors.address)}
            />
            {mergedErrors.address && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.address}</p>
            )}
          </div>
        </div>
      </div>

      {/* Academic & Enrollment Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-5 border-b border-slate-100 pb-4">
          <h2 className="text-base font-semibold text-slate-900">Academic & Enrollment Details</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Roll number, department, program, and current academic status.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="rollNumber" className="block text-sm font-medium text-slate-700">
              Roll Number <span className="text-rose-500">*</span>
            </label>
            <input
              id="rollNumber"
              name="rollNumber"
              type="text"
              value={formData.rollNumber}
              onChange={handleChange}
              placeholder="e.g. CS-2026-001"
              className={inputClassName(mergedErrors.rollNumber)}
            />
            {mergedErrors.rollNumber && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.rollNumber}</p>
            )}
          </div>

          <div>
            <label htmlFor="department" className="block text-sm font-medium text-slate-700">
              Department <span className="text-rose-500">*</span>
            </label>
            <input
              id="department"
              name="department"
              type="text"
              list="department-options"
              value={formData.department}
              onChange={handleChange}
              placeholder="e.g. Computer Science"
              className={inputClassName(mergedErrors.department)}
            />
            <datalist id="department-options">
              {DEPARTMENT_SUGGESTIONS.map((dept) => (
                <option key={dept} value={dept} />
              ))}
            </datalist>
            {mergedErrors.department && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.department}</p>
            )}
          </div>

          <div>
            <label htmlFor="course" className="block text-sm font-medium text-slate-700">
              Course <span className="text-rose-500">*</span>
            </label>
            <input
              id="course"
              name="course"
              type="text"
              value={formData.course}
              onChange={handleChange}
              placeholder="e.g. B.Tech CSE"
              className={inputClassName(mergedErrors.course)}
            />
            {mergedErrors.course && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.course}</p>
            )}
          </div>

          <div>
            <label htmlFor="yearSemester" className="block text-sm font-medium text-slate-700">
              Year / Semester <span className="text-rose-500">*</span>
            </label>
            <input
              id="yearSemester"
              name="yearSemester"
              type="text"
              value={formData.yearSemester}
              onChange={handleChange}
              placeholder="e.g. 2nd Year / Sem 4"
              className={inputClassName(mergedErrors.yearSemester)}
            />
            {mergedErrors.yearSemester && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.yearSemester}</p>
            )}
          </div>

          <div>
            <label htmlFor="admissionDate" className="block text-sm font-medium text-slate-700">
              Admission Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="admissionDate"
              name="admissionDate"
              type="date"
              value={formData.admissionDate}
              onChange={handleChange}
              className={inputClassName(mergedErrors.admissionDate)}
            />
            {mergedErrors.admissionDate && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.admissionDate}</p>
            )}
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-slate-700">
              Status <span className="text-rose-500">*</span>
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputClassName(mergedErrors.status)}
            >
              {STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
            {mergedErrors.status && (
              <p className="mt-1 text-xs text-rose-600">{mergedErrors.status}</p>
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link
          to={cancelTo}
          className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;
