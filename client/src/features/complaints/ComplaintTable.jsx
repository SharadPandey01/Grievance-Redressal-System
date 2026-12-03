import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, ChevronRight, Building } from 'lucide-react';
import { StatusBadge, PriorityBadge, Skeleton } from '../../components/ui';
import { formatDate, getDaysOverdue } from '../../lib/format';
import { classNames } from '../../lib/classNames';

export function ComplaintTable({
  complaints = [],
  loading = false,
  showAssignee = false,
  showFiler = false,
  renderActions = null,
  className = '',
}) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className={classNames('overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm', className)}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 border-collapse">
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-3 py-3">Code</th>
                <th scope="col" className="px-3 py-3">Title & Category</th>
                <th scope="col" className="px-3 py-3">Priority</th>
                <th scope="col" className="px-3 py-3">Status</th>
                {showFiler && <th scope="col" className="px-3 py-3">Filed By</th>}
                {showAssignee && <th scope="col" className="px-3 py-3">Assigned</th>}
                <th scope="col" className="px-3 py-3">Submitted</th>
                <th scope="col" className="px-3 py-3">SLA Target</th>
                <th scope="col" className="px-3 py-3 text-right"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-3 py-3"><Skeleton width="80px" height="20px" /></td>
                  <td className="px-3 py-3">
                    <div className="space-y-1.5">
                      <Skeleton width="70%" height="16px" />
                      <Skeleton width="40%" height="12px" />
                    </div>
                  </td>
                  <td className="px-3 py-3"><Skeleton width="60px" height="22px" /></td>
                  <td className="px-3 py-3"><Skeleton width="75px" height="22px" /></td>
                  {showFiler && <td className="px-3 py-3"><Skeleton width="80px" height="16px" /></td>}
                  {showAssignee && <td className="px-3 py-3"><Skeleton width="80px" height="16px" /></td>}
                  <td className="px-3 py-3"><Skeleton width="70px" height="14px" /></td>
                  <td className="px-3 py-3"><Skeleton width="80px" height="14px" /></td>
                  <td className="px-3 py-3 text-right"><Skeleton width="20px" height="20px" className="ml-auto rounded-full" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className={classNames('overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm', className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300 border-collapse">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th scope="col" className="px-3 py-3">Code</th>
              <th scope="col" className="px-3 py-3">Title & Category</th>
              <th scope="col" className="px-3 py-3">Priority</th>
              <th scope="col" className="px-3 py-3">Status</th>
              {showFiler && <th scope="col" className="px-3 py-3">Filed By</th>}
              {showAssignee && <th scope="col" className="px-3 py-3">Assigned</th>}
              <th scope="col" className="px-3 py-3">Submitted</th>
              <th scope="col" className="px-3 py-3">SLA Target</th>
              <th scope="col" className="px-3 py-3 text-right"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {complaints.map((c) => {
              const categoryName = c.category?.name || c.category || 'General';
              const departmentName = c.category?.department;
              const isResolved = c.status === 'Resolved';
              const isOverdue = !!c.isOverdue;
              const isHighPriority = c.priority === 'High';

              const daysOverdue = isOverdue ? getDaysOverdue(c.dueAt) : 0;

              return (
                <tr
                  key={c._id}
                  onClick={() => navigate(`/complaints/${c._id}`)}
                  className={classNames(
                    'group cursor-pointer transition-colors duration-150',
                    isOverdue
                      ? 'bg-rose-50/60 dark:bg-rose-500/5 hover:bg-rose-100/70 dark:hover:bg-rose-500/10 border-l-4 border-l-rose-500'
                      : isResolved
                      ? 'bg-emerald-50/20 dark:bg-emerald-500/5 hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                      : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                  )}
                >
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="font-mono text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 group-hover:border-indigo-200 dark:group-hover:border-indigo-500/30 transition-colors text-[11px]">
                      {c.code || 'GRV-XXXX'}
                    </span>
                  </td>

                  <td className="px-3 py-3">
                    <div className="font-medium text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-sm">
                      {c.title}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                      <span className="font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                        {categoryName}
                      </span>
                      {departmentName && (
                        <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500 hidden sm:flex">
                          <Building className="h-3 w-3" />
                          <span className="hidden md:inline">{departmentName}</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-1">
                      <PriorityBadge priority={c.priority} size="sm" />
                      {isHighPriority && (
                        <span className="inline-flex items-center rounded-full bg-rose-100 dark:bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase tracking-wide border border-rose-200 dark:border-rose-500/30">
                          Urgent
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3 whitespace-nowrap">
                    <StatusBadge status={c.status} size="sm" />
                  </td>

                  {showFiler && (
                    <td className="px-3 py-3 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1">
                        <span className={c.isAnonymous ? 'italic font-medium text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200 line-clamp-1'}>
                          {c.isAnonymous
                            ? 'Anon.'
                            : (c.filedBy?.name || c.filedByLabel || 'Complainant').split(' ')[0]}
                        </span>
                      </div>
                    </td>
                  )}

                  {showAssignee && (
                    <td className="px-3 py-3 whitespace-nowrap text-xs text-slate-700 dark:text-slate-200">
                      <span className={c.assignedTo?.name ? 'font-medium text-slate-800 dark:text-slate-100 line-clamp-1' : 'text-slate-400 dark:text-slate-500 italic'}>
                        {c.assignedTo?.name ? (c.assignedTo.name.split(' ')[0]) : '—'}
                      </span>
                    </td>
                  )}

                  <td className="px-3 py-3 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {formatDate(c.createdAt)}
                  </td>

                  <td className="px-3 py-3 whitespace-nowrap text-xs">
                    {isOverdue ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300 bg-rose-100/90 dark:bg-rose-500/10 px-2 py-0.5 rounded-md border border-rose-200 dark:border-rose-500/30 shadow-xs tabular-nums">
                        <AlertTriangle className="h-3 w-3 text-rose-600 dark:text-rose-400 shrink-0" />
                        <span className="hidden sm:inline">{daysOverdue}d overdue</span>
                        <span className="sm:hidden">{daysOverdue}d</span>
                      </span>
                    ) : c.dueAt && !['Resolved', 'Closed'].includes(c.status) ? (
                      <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 tabular-nums">
                        <Clock className="h-3 w-3 text-slate-400 dark:text-slate-500 shrink-0" />
                        <span className="hidden sm:inline">{formatDate(c.dueAt)}</span>
                        <span className="sm:hidden text-[10px]">{new Date(c.dueAt).toLocaleDateString('en-US', {month: '2-digit', day: '2-digit'})}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-500">—</span>
                    )}
                  </td>

                  <td className="px-3 py-3 whitespace-nowrap text-right text-xs">
                    {renderActions ? (
                      <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                        {renderActions(c)}
                      </div>
                    ) : (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ComplaintTable;
