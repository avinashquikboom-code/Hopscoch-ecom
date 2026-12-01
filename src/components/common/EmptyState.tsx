import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <span className="w-24 h-24 rounded-full bg-sunshine-100 dark:bg-gray-800 flex items-center justify-center mb-5">
        <Icon className="w-10 h-10 text-sunshine-600 dark:text-sunshine-300" />
      </span>
      <h3 className="font-heading font-semibold text-lg text-gray-900 dark:text-white mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm">
          {description}
        </p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="h-12 px-7 bg-brand-600 text-white font-extrabold text-sm rounded-full hover:bg-brand-700 transition-colors cursor-pointer"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
