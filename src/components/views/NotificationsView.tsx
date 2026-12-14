import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CheckCheck,
  Clock,
  CreditCard,
  MessageSquareQuote,
  Trash2,
  XCircle,
} from 'lucide-react';
import { AdminNotification, NavSection, NotificationType } from '../../types/salon';
import { EmptyState } from '../ui/EmptyState';

interface NotificationsViewProps {
  notifications: AdminNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDeleteNotification: (id: string) => void;
  onNavigate: (section: NavSection) => void;
}

const TYPE_META: Record<
  NotificationType,
  { label: string; icon: React.ComponentType<{ className?: string }>; tone: string }
> = {
  new_booking: {
    label: 'New Booking',
    icon: CalendarDays,
    tone: 'bg-[#FAF7F4] text-[#3D2720] border-[#DED3C8]',
  },
  payment_success: {
    label: 'Payment Settled',
    icon: CreditCard,
    tone: 'bg-[#EFF7F2] text-[#216142] border-[#CBE3D4]',
  },
  cancelled_booking: {
    label: 'Cancellation',
    icon: XCircle,
    tone: 'bg-[#FCF0F1] text-[#9E3B42] border-[#EBCBD0]',
  },
  new_review: {
    label: 'Customer Review',
    icon: MessageSquareQuote,
    tone: 'bg-[#F7ECEC] text-[#9B6364] border-[#E8CECF]',
  },
  upcoming_appointment: {
    label: 'Schedule Alert',
    icon: Clock,
    tone: 'bg-[#FDF6EB] text-[#8C5A18] border-[#EED9B8]',
  },
};

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onDeleteNotification,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | NotificationType>('all');

  const filtered = notifications.filter((n) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Notifications Center
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Real-time alerts for new bookings, successful payments, cancellations, reviews, and upcoming slots.
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#2B1D17] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark All Read ({unreadCount})</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2] w-fit">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'unread', label: 'Unread' },
            { id: 'new_booking', label: 'Bookings' },
            { id: 'payment_success', label: 'Payments' },
            { id: 'cancelled_booking', label: 'Cancellations' },
            { id: 'new_review', label: 'Reviews' },
            { id: 'upcoming_appointment', label: 'Upcoming' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-white text-[#2B1D17] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2B1D17]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You are all caught up"
          description="There are no notifications matching this filter right now."
          actionLabel="View All Alerts"
          onAction={() => setFilter('all')}
        />
      ) : (
        <div className="bg-white border border-[#E5DCD2] rounded-xl divide-y divide-[#EFE7DF] overflow-hidden">
          {filtered.map((notif) => {
            const meta = TYPE_META[notif.type];
            const Icon = meta.icon;

            return (
              <div
                key={notif.id}
                className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  !notif.read ? 'bg-[#FDF9F8]' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${meta.tone}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#2B1D17]">{notif.title}</p>
                      <span className="text-[11px] text-[#78655B]">· {meta.label}</span>
                      <span className="text-[11px] font-mono text-[#8B766B]">
                        · {notif.timestamp}
                      </span>
                      {!notif.read && (
                        <span className="text-[11px] font-medium text-[#9B6364]">· Unread</span>
                      )}
                    </div>
                    <p className="text-xs text-[#5A473E] leading-relaxed">{notif.message}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onMarkRead(notif.id);
                      onNavigate(notif.targetSection);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
                  >
                    <span>Open</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNotification(notif.id)}
                    aria-label="Delete notification"
                    className="p-1.5 rounded-lg text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] hover:bg-[#F7E0E2]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
