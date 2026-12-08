import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { getApiErrorMessage, studentApi } from '../services/api';
import { formatDate, getInitials } from '../constants/studentOptions';
import AlertBanner from '../components/AlertBanner';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-slate-900">{value || '—'}</p>
      </div>
    </div>
  );
}

function StudentDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ''
  );

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await studentApi.getById(id);
      setStudent(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load student details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const handleConfirmDelete = async () => {
    if (!student) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await studentApi.remove(student.id);
      navigate('/students', {
        state: {
          successMessage: `${student.fullName} was deleted successfully.`,
        },
      });
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, 'Could not delete student.'));
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading student profile..." />;
  }

  if (error || !student) {
    return (
      <div className="space-y-4">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
        <AlertBanner
          variant="error"
          title="Unable to load student"
          message={error || 'Student not found.'}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
      </div>

      {successMessage && (
        <AlertBanner
          variant="success"
          message={successMessage}
          onDismiss={() => setSuccessMessage('')}
        />
      )}

      {/* Profile Header Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-xs">
              {getInitials(student.fullName)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900">{student.fullName}</h2>
                <StatusBadge status={student.status} />
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Roll No: <span className="font-medium text-slate-700">{student.rollNumber}</span> ·{' '}
                {student.department}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/students/${student.id}/edit`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => {
                setDeleteError('');
                setDeleteModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </section>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
            Personal & Contact Information
          </h3>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoRow icon={Mail} label="Email Address" value={student.email} />
            <InfoRow icon={Phone} label="Phone Number" value={student.phoneNumber} />
            <InfoRow icon={User} label="Gender" value={student.gender} />
            <InfoRow icon={Calendar} label="Date of Birth" value={formatDate(student.dateOfBirth)} />
            <div className="sm:col-span-2">
              <InfoRow icon={MapPin} label="Residential Address" value={student.address} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
            Academic & Enrollment Details
          </h3>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <InfoRow icon={Building2} label="Department" value={student.department} />
            <InfoRow icon={BookOpen} label="Course" value={student.course} />
            <InfoRow icon={BookOpen} label="Year / Semester" value={student.yearSemester} />
            <InfoRow
              icon={Calendar}
              label="Admission Date"
              value={formatDate(student.admissionDate)}
            />
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <div className="flex flex-wrap justify-between gap-2">
              <span>Created: {formatDate(student.createdAt)}</span>
              <span>Last Updated: {formatDate(student.updatedAt)}</span>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDeleteModal
        isOpen={deleteModalOpen}
        student={student}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={() => !isDeleting && setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default StudentDetailsPage;
