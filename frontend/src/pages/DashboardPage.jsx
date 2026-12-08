import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  RefreshCw,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { dashboardApi, getApiErrorMessage } from '../services/api';
import { STATUS_STYLES, formatDate, getInitials } from '../constants/studentOptions';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardApi.getStats();
      setStats(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard statistics..." />;
  }

  if (error) {
    return (
      <AlertBanner
        variant="error"
        title="Could not load dashboard"
        message={error}
        action={
          <button
            type="button"
            onClick={fetchStats}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        }
      />
    );
  }

  const total = stats?.totalStudents ?? 0;
  const maxDeptCount = Math.max(
    ...(stats?.departmentBreakdown?.map((d) => d.count) || [1]),
    1
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={total}
          subtitle="All enrolled records"
          icon={Users}
          iconBg="bg-indigo-50"
          iconColor="text-indigo-600"
        />
        <StatCard
          title="Active Students"
          value={stats?.activeStudents ?? 0}
          subtitle={`${total ? Math.round(((stats?.activeStudents ?? 0) / total) * 100) : 0}% of total`}
          icon={UserCheck}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
        />
        <StatCard
          title="Graduated"
          value={stats?.graduatedStudents ?? 0}
          subtitle="Completed programs"
          icon={GraduationCap}
          iconBg="bg-sky-50"
          iconColor="text-sky-600"
        />
        <StatCard
          title="Departments"
          value={stats?.totalDepartments ?? 0}
          subtitle={`${stats?.inactiveStudents ?? 0} inactive · ${stats?.suspendedStudents ?? 0} suspended`}
          icon={Building2}
          iconBg="bg-amber-50"
          iconColor="text-amber-600"
        />
      </section>

      {total === 0 ? (
        <EmptyState
          title="No students enrolled yet"
          description="Add your first student record to see department breakdowns, status metrics, and recent admissions."
          action={
            <Link
              to="/students/new"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              <UserPlus className="h-4 w-4" />
              Add First Student
            </Link>
          }
        />
      ) : (
        <>
          {/* Breakdown Charts */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Department Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Students by Department</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Distribution across academic departments
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                  {stats.departmentBreakdown.length} depts
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {stats.departmentBreakdown.map((item) => {
                  const widthPct = Math.round((item.count / maxDeptCount) * 100);
                  return (
                    <div key={item.department}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">{item.department}</span>
                        <span className="font-semibold text-slate-900">{item.count}</span>
                      </div>
                      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Enrollment Status</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Breakdown of student academic status
                </p>
              </div>

              <div className="mt-5 space-y-4">
                {stats.statusBreakdown.map((item) => {
                  const pct = total ? Math.round((item.count / total) * 100) : 0;
                  const barColor = STATUS_STYLES[item.status]?.bar || 'bg-slate-400';

                  return (
                    <div key={item.status}>
                      <div className="flex items-center justify-between text-sm">
                        <StatusBadge status={item.status} />
                        <span className="font-semibold text-slate-900">
                          {item.count}{' '}
                          <span className="text-xs font-normal text-slate-500">({pct}%)</span>
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Recent Students */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Recent Admissions</h2>
                <p className="mt-0.5 text-xs text-slate-500">Latest student records added</p>
              </div>
              <Link
                to="/students"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {stats.recentStudents.map((student) => (
                <Link
                  key={student.id}
                  to={`/students/${student.id}`}
                  className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                      {getInitials(student.fullName)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{student.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {student.rollNumber} · {student.department}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-xs text-slate-500">
                      Admitted {formatDate(student.admissionDate)}
                    </span>
                    <StatusBadge status={student.status} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default DashboardPage;
