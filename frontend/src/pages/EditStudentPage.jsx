import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getApiErrorMessage, getApiFieldErrors, studentApi } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import LoadingSpinner from '../components/LoadingSpinner';
import StudentForm from '../components/StudentForm';

function EditStudentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  const fetchStudent = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await studentApi.getById(id);
      setStudent(response.data);
    } catch (err) {
      setLoadError(getApiErrorMessage(err, 'Failed to load student details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const handleUpdateStudent = async (payload) => {
    setIsSubmitting(true);
    setSubmitError('');
    setServerErrors({});

    try {
      await studentApi.update(id, payload);
      navigate(`/students/${id}`, {
        state: {
          successMessage: 'Student details updated successfully.',
        },
      });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Failed to update student.'));
      setServerErrors(getApiFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading student record..." />;
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
        <AlertBanner variant="error" title="Could not load student" message={loadError} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link
          to={`/students/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Student Profile
        </Link>
      </div>

      <StudentForm
        initialValues={student}
        onSubmit={handleUpdateStudent}
        isSubmitting={isSubmitting}
        submitError={submitError}
        serverErrors={serverErrors}
        submitLabel="Update Student"
        cancelTo={`/students/${id}`}
      />
    </div>
  );
}

export default EditStudentPage;
