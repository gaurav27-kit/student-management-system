import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getApiErrorMessage, getApiFieldErrors, studentApi } from '../services/api';
import StudentForm from '../components/StudentForm';

function AddStudentPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [serverErrors, setServerErrors] = useState({});

  const handleCreateStudent = async (payload) => {
    setIsSubmitting(true);
    setSubmitError('');
    setServerErrors({});

    try {
      const response = await studentApi.create(payload);
      navigate('/students', {
        state: {
          successMessage: `${response.data.fullName} has been added successfully.`,
        },
      });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err, 'Failed to create student.'));
      setServerErrors(getApiFieldErrors(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/students"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </Link>
      </div>

      <StudentForm
        onSubmit={handleCreateStudent}
        isSubmitting={isSubmitting}
        submitError={submitError}
        serverErrors={serverErrors}
        submitLabel="Create Student"
        cancelTo="/students"
      />
    </div>
  );
}

export default AddStudentPage;
