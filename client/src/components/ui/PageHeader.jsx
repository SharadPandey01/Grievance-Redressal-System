import { ChevronRight } from 'lucide-react';
import { classNames } from '../../lib/classNames';

export function PageHeader({
  title,
  description,
  action,
  breadcrumbs,
  badge,
  className = '',
}) {
  return (
    <div className={classNames('mb-6 pb-5 border-b border-slate-200/80 dark:border-slate-800/80', className)}>
      {/* Optional Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="mb-2.5 flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <div key={crumb.label} className="flex items-center space-x-1.5">
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />}
                {isLast || !crumb.href ? (
                  <span className="font-medium text-slate-800 dark:text-slate-200">{crumb.label}</span>
                ) : (
                  <a
                    href={crumb.href}
                    className="hover:text-indigo-600 transition-colors"
                  >
                    {crumb.label}
                  </a>
                )}
              </div>
            );
          })}
        </nav>
      )}

      {/* Title + Action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
              {title}
            </h1>
            {badge && <div className="shrink-0">{badge}</div>}
          </div>
          {description && (
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            {action}
          </div>
        )}
      </div>
    </div>
  );
}

export default PageHeader;
