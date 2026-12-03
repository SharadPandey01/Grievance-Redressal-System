import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronRight, Building, User } from 'lucide-react';
import { StatusBadge, PriorityBadge } from '../../components/ui';
import { formatDate, getDaysOverdue } from '../../lib/format';
import { classNames } from '../../lib/classNames';

export function ComplaintCard({
  complaint,
  showAssignee = false,
  showFiler = false,
  renderActions = null,
  className = '',
}) {
  if (!complaint) return null;

  const categoryName = complaint.category?.name || complaint.category || 'General';
  const departmentName = complaint.category?.department;
  const isResolved = complaint.status === 'Resolved';
  const isOverdue = !!complaint.isOverdue;
  const isHighPriority = complaint.priority === 'High';
  const daysOverdue = isOverdue ? getDaysOverdue(complaint.dueAt) : 0;

  return (
    <Link
      to={`/complaints/${complaint._id}`}
      className={classNames(
        'group block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs transition-all duration-200',
        'hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:shadow-md hover:bg-slate-50/40 dark:hover:bg-slate-800/40',
        isOverdue ? 'border-l-4 border-l-rose-500 bg-rose-50/20 dark:bg-rose-500/5' : isResolved ? 'border-l-4 border-l-emerald-500' : '',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/30 transition-colors">
            {complaint.code || 'GRV-XXXX'}
          </span>
          {isResolved && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 animate-pulse">
              <CheckCircle2 className="h-3 w-3" />
              Action needed
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <PriorityBadge priority={complaint.priority} size="sm" />
          {isHighPriority && (
            <span className="inline-flex items-center rounded-full bg-rose-100 dark:bg-rose-500/10 px-1.5 py-0.2 text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide border border-rose-300 dark:border-rose-500/30">
              Urgent
            </span>
          )}
          <StatusBadge status={complaint.status} size="sm" />
        </div>
      </div>

      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
        {complaint.title}
      </h4>

      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
        <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800 px-2 py-0.5 rounded">
          {categoryName}
        </span>
        {departmentName && (
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Building className="h-3 w-3 text-slate-400 dark:text-slate-500" />
            {departmentName}
          </span>
        )}
      </div>

      {(showFiler || showAssignee) && (
        <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          {showFiler && (
            <div className="flex items-center gap-1">
              <User className="h-3 w-3 text-slate-400 dark:text-slate-500" />
              <span className={complaint.isAnonymous ? 'italic font-medium text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}>
                {complaint.isAnonymous
                  ? 'Anonymous'
                  : complaint.filedBy?.name || complaint.filedByLabel || 'Complainant'}
              </span>
            </div>
          )}
          {showAssignee && (
            <div className="flex items-center gap-1">
              <span className="text-slate-400 dark:text-slate-500">Assigned:</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {complaint.assignedTo?.name || 'Unassigned'}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">
          Filed {formatDate(complaint.createdAt)}
        </span>

        <div className="flex items-center gap-2">
          {isOverdue ? (
            <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-500/30">
              <AlertTriangle className="h-3 w-3 text-rose-600 dark:text-rose-400" />
              {daysOverdue} {daysOverdue === 1 ? 'day' : 'days'} overdue
            </span>
          ) : complaint.dueAt && !['Resolved', 'Closed'].includes(complaint.status) ? (
            <span className="text-slate-500 dark:text-slate-400">
              Due {formatDate(complaint.dueAt)}
            </span>
          ) : null}

          {!renderActions && (
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
          )}
        </div>
      </div>

      {renderActions && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          {renderActions(complaint)}
        </div>
      )}
    </Link>
  );
}

export default ComplaintCard;
