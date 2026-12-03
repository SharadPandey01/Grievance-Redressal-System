import { classNames } from '../../lib/classNames';

export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={classNames(
        'rounded-2xl border border-slate-200/80 bg-white dark:bg-slate-900 dark:border-slate-800 shadow-sm transition-all',
        hover ? 'hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700' : '',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

Card.Header = function CardHeader({ children, className = '', ...props }) {
  return (
    <div
      className={classNames('px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-1', className)}
      {...props}
    >
      {children}
    </div>
  );
};

Card.Title = function CardTitle({ children, className = '', as: Component = 'h3', ...props }) {
  return (
    <Component
      className={classNames('text-lg font-semibold text-slate-900 dark:text-slate-100 tracking-tight', className)}
      {...props}
    >
      {children}
    </Component>
  );
};

Card.Description = function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={classNames('text-sm text-slate-500 dark:text-slate-400', className)} {...props}>
      {children}
    </p>
  );
};

Card.Content = function CardContent({ children, className = '', ...props }) {
  return (
    <div className={classNames('p-6', className)} {...props}>
      {children}
    </div>
  );
};

Card.Footer = function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={classNames('px-6 py-4 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 rounded-b-xl flex items-center justify-between', className)}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
