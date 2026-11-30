import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHrActivities } from '../../redux/actions/dashboardAction';

const checklistItems = [
  { type: 'ADD_EMPLOYEE', label: 'Add Employee', path: '/dashboard/employee/add', icon: 'fa-user-plus' },
  { type: 'UPDATE_EMPLOYEE', label: 'Update Employee', path: '/dashboard/employee/view', icon: 'fa-user-pen' },
  { type: 'APPROVE_LEAVE', label: 'Approve Leave', path: '/dashboard/leave/leave_request', icon: 'fa-calendar-check' },
  { type: 'MANAGE_ATTENDANCE', label: 'Manage Attendance', path: '/dashboard/attendance/today_attendance', icon: 'fa-clipboard-check' },
  { type: 'ASSIGN_ASSET', label: 'Assign Asset', path: '/dashboard/asset/assign', icon: 'fa-laptop' },
];

const HrActivityChecklist = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getHrActivities();
      if (!Array.isArray(result)) {
        throw new Error('Invalid HR activity response');
      }
      setActivities(result);
    } catch (loadError) {
      setError('Unable to load today’s HR activity checklist.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  const completedTypes = new Set(activities.map((activity) => activity.activityType));
  const completedCount = checklistItems.filter((item) => completedTypes.has(item.type)).length;
  const progress = Math.round((completedCount / checklistItems.length) * 100);

  return (
    <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-4" aria-labelledby="hr-activity-title">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
        <div>
          <h2 id="hr-activity-title" className="text-base font-bold text-gray-800">
            HR Activity Checklist
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">Track today’s key HR actions</p>
        </div>
        <div className="text-sm font-semibold text-slate-700" aria-live="polite">
          {loading ? 'Loading…' : error ? 'Unavailable' : `${completedCount} of ${checklistItems.length} completed`}
        </div>
      </div>

      <div
        className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-4"
        role="progressbar"
        aria-label="HR activities completed"
        aria-valuemin={0}
        aria-valuemax={checklistItems.length}
        aria-valuenow={completedCount}
      >
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {error ? (
        <div className="flex items-center justify-between gap-3 rounded-lg bg-red-50 border border-red-100 p-3 text-sm text-red-700" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadActivities} className="font-semibold hover:underline">
            Retry
          </button>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading today’s activities…</p>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
          {checklistItems.map((item) => {
            const completed = completedTypes.has(item.type);
            return (
              <li key={item.type}>
                <Link
                  to={item.path}
                  className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 hover:bg-slate-50 transition-colors"
                >
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${completed ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                    {completed ? (
                      <i className="fas fa-check text-sm" aria-label="Completed" />
                    ) : (
                      <i className="far fa-circle text-sm" aria-label="Pending" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-medium ${completed ? 'text-slate-800' : 'text-slate-600'}`}>
                      {item.label}
                    </span>
                    <span className="block text-xs text-slate-400">
                      {completed ? 'Completed today' : 'Pending'}
                    </span>
                  </span>
                  <i className={`fas ${item.icon} text-slate-300 text-sm`} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default HrActivityChecklist;
