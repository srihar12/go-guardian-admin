import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white border border-[#E5DCD2] rounded-xl">
      <div className="w-12 h-12 rounded-xl bg-[#F4EFE9] border border-[#E5DCD2] flex items-center justify-center text-[#9B6364] mb-4">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-lg font-semibold text-[#2B1D17] font-editorial">{title}</h4>
      <p className="text-sm text-[#6B5B53] max-w-md mt-1">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
