import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Eye,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { dashboardApi, getApiErrorMessage, studentApi } from '../services/api';
import { STATUS_OPTIONS, formatDate, getInitials } from '../constants/studentOptions';
import AlertBanner from '../components/AlertBanner';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

function StudentsListPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ''
  );

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Clear router state after consuming flash success message
  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await dashboardApi.getStats();
      const deptNames =
        response?.data?.departmentBreakdown?.map((d) => d.department) || [];
      setDepartments(deptNames);
    } catch {
      // Non-blocking: list still loads even if stats call fails
    }
  }, []);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await studentApi.getAll({
        search: debouncedSearch,
        department: departmentFilter,
        status: statusFilter,
      });
      setStudents(response.data || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch students.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, departmentFilter, statusFilter]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const hasActiveFilters =
    Boolean(searchInput) || departmentFilter !== 'All' || statusFilter !== 'All';

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setDepartmentFilter('All');
    setStatusFilter('All');
  };

  const handleOpenDelete = (student) => {
    setDeleteError('');
    setStudentToDelete(student);
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await studentApi.remove(studentToDelete.id);
      const removedName = studentToDelete.fullName;
      setStudentToDelete(null);
      setSuccessMessage(`${removedName} was deleted successfully.`);
      await Promise.all([fetchStudents(), fetchDepartments()]);
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, 'Could not delete student.'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {successMessage && (
        <AlertBanner
          variant="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage('')}
        />
      )}

      {error && (
        <AlertBanner
          variant="error"
          title="Error loading students"
          message={error}
          onDismiss={() => setError('')}
        />
      )}

      {/* Search & Filters Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by name, email, or roll number..."
              aria-label="Search students"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing <strong className="text-slate-800">{students.length}</strong>{' '}
            {students.length === 1 ? 'student' : 'students'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Loading students..." />
      ) : students.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching students found' : 'No students added yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your search text or department/status filters.'
              : 'Get started by adding your first student record.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Clear Filters
              </button>
            ) : (
              <Link
                to="/students/new"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <UserPlus className="h-4 w-4" />
                Add Student
              </Link>
            )
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5">Roll No.</th>
                    <th className="px-5 py-3.5">Department & Course</th>
                    <th className="px-5 py-3.5">Year / Sem</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student) => (
                    <tr key={student.id} className="transition hover:bg-slate-50/80">
                      <td className="px-5 py-4">
                        <Link
                          to={`/students/${student.id}`}
                          className="flex items-center gap-3 group"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                            {getInitials(student.fullName)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 group-hover:text-indigo-600">
                              {student.fullName}
                            </p>
                            <p className="text-xs text-slate-500">{student.email}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                        {student.rollNumber}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">{student.department}</p>
                        <p className="text-xs text-slate-500">{student.course}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {student.yearSemester}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Link
                            to={`/students/${student.id}`}
                            title="View Details"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-indigo-600"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/students/${student.id}/edit`}
                            title="Edit Student"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-amber-600"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(student)}
                            title="Delete Student"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {students.map((student) => (
              <div
                key={student.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/students/${student.id}`} className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                      {getInitials(student.fullName)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{student.fullName}</p>
                      <p className="text-xs text-slate-500">{student.rollNumber}</p>
                    </div>
                  </Link>
                  <StatusBadge status={student.status} />
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div>
                    <span className="text-slate-400">Department: </span>
                    <span className="font-medium text-slate-800">{student.department}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Course: </span>
                    <span className="font-medium text-slate-800">{student.course}</span>
                  </div>
                  <div className="col-span-2 truncate">
                    <span className="text-slate-400">Email: </span>
                    <span>{student.email}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400">Admitted: </span>
                    <span>{formatDate(student.admissionDate)}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <Link
                    to={`/students/${student.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <Link
                    to={`/students/${student.id}/edit`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleOpenDelete(student)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(studentToDelete)}
        student={studentToDelete}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={() => !isDeleting && setStudentToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default StudentsListPage;
