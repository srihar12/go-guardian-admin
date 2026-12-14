import React from 'react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  XCircle,
} from 'lucide-react';

export type StatusVariant =
  | 'Confirmed'
  | 'Pending'
  | 'Completed'
  | 'Cancelled'
  | 'Active'
  | 'Scheduled'
  | 'Expired'
  | 'Paid'
  | 'Partial'
  | 'Successful'
  | 'Failed'
  | 'Refunded'
  | 'Approved'
  | 'Rejected'
  | 'Hidden'
  | 'Visible';

interface StatusBadgeProps {
  status: StatusVariant | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toLowerCase();

  let colorClass = 'text-[#5A473E] bg-[#F4EFE9] border-[#E5DCD2]';
  let Icon = Clock;

  if (
    normalized === 'confirmed' ||
    normalized === 'completed' ||
    normalized === 'active' ||
    normalized === 'paid' ||
    normalized === 'successful' ||
    normalized === 'approved' ||
    normalized === 'visible'
  ) {
    colorClass = 'text-[#216142] bg-[#EFF7F2] border-[#CBE3D4]';
    Icon = normalized === 'visible' ? Eye : CheckCircle2;
  } else if (
    normalized === 'pending' ||
    normalized === 'partial' ||
    normalized === 'scheduled'
  ) {
    colorClass = 'text-[#8C5A18] bg-[#FDF6EB] border-[#EED9B8]';
    Icon = normalized === 'scheduled' ? CalendarClock : Clock;
  } else if (normalized === 'refunded') {
    colorClass = 'text-[#6A4A6B] bg-[#F7F1F7] border-[#E1D1E2]';
    Icon = RotateCcw;
  } else if (
    normalized === 'cancelled' ||
    normalized === 'failed' ||
    normalized === 'rejected' ||
    normalized === 'expired'
  ) {
    colorClass = 'text-[#9E3B42] bg-[#FCF0F1] border-[#EBCBD0]';
    Icon = normalized === 'expired' ? AlertCircle : XCircle;
  } else if (normalized === 'hidden') {
    colorClass = 'text-[#6B5B53] bg-[#F4EFE9] border-[#DED3C8]';
    Icon = EyeOff;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 ${colorClass}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};
