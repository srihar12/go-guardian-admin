import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CalendarClock,
  Check,
  Eye,
  ListFilter,
  Search,
  X,
} from 'lucide-react';
import { Appointment, BookingStatus, Service } from '../../types/salon';
import { DEFAULT_TIME_SLOTS } from '../../data/mockData';
import { formatCurrency, formatDisplayDate } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';

interface AppointmentsViewProps {
  appointments: Appointment[];
  services: Service[];
  currencySymbol: string;
  maxCapacityPerSlot: number;
  onUpdateStatus: (id: string, status: BookingStatus) => void;
  onReschedule: (id: string, newDate: string, newTimeSlot: string) => void;
}

interface RegisteredUserRecord {
  _id?: string;
  id?: string;
  name?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  phoneNumber?: string;
}

const API_APPOINTMENTS = 'https://parlour-backend-a2c7.onrender.com/api/appointments';

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  appointments,
  services,
  currencySymbol,
  maxCapacityPerSlot,
  onUpdateStatus,
  onReschedule,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');

  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUserRecord[]>([]);

  // Reschedule modal state
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newTimeSlot, setNewTimeSlot] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');
  const [isSavingReschedule, setIsSavingReschedule] = useState(false);

  // Calendar view selected month/day
  const [calendarMonth, setCalendarMonth] = useState('2026-12');
  const [calendarSelectedDate, setCalendarSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  // Fetch registered users so appointments always display full registration phone & email
  useEffect(() => {
    let isMounted = true;
    async function loadRegisteredUsers() {
      const endpoints = [
        'https://parlour-backend-a2c7.onrender.com/api/auth/users',
        'https://parlour-backend-a2c7.onrender.com/api/users',
        'https://parlour-backend-a2c7.onrender.com/api/customers',
      ];
      for (const url of endpoints) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await res.json();
          const list = Array.isArray(data)
            ? data
            : Array.isArray(data?.users)
              ? data.users
              : Array.isArray(data?.customers)
                ? data.customers
                : null;
          if (list && isMounted) {
            setRegisteredUsers(list);
            break;
          }
        } catch {
          // Try next endpoint
        }
      }
    }
    loadRegisteredUsers();
    return () => {
      isMounted = false;
    };
  }, []);

  const getMongoId = (apt: Appointment) => {
    const raw = apt as any;
    return String(raw._id || apt.id);
  };

  const resolveContact = (apt: Appointment) => {
    const raw = apt as any;
    const populatedUser =
      (typeof raw.userId === 'object' && raw.userId) ||
      (typeof raw.user === 'object' && raw.user) ||
      (typeof raw.customer === 'object' && raw.customer) ||
      null;

    const targetUserId =
      typeof raw.userId === 'string'
        ? raw.userId
        : populatedUser?._id || populatedUser?.id || '';
    const targetName = (apt.customerName || raw.name || '').trim().toLowerCase();
    const directEmail = (
      apt.customerEmail ||
      raw.email ||
      populatedUser?.email ||
      ''
    ).trim();
    const directPhone = (
      apt.customerPhone ||
      raw.phone ||
      raw.mobile ||
      raw.phoneNumber ||
      populatedUser?.phone ||
      populatedUser?.mobile ||
      populatedUser?.phoneNumber ||
      ''
    ).trim();

    const matchedUser = registeredUsers.find((u) => {
      const uid = String(u._id || u.id || '');
      const uName = (u.name || u.fullName || '').trim().toLowerCase();
      const uEmail = (u.email || '').trim().toLowerCase();
      if (targetUserId && uid && uid === targetUserId) return true;
      if (directEmail && uEmail && uEmail === directEmail.toLowerCase()) return true;
      if (targetName && uName && uName === targetName) return true;
      return false;
    });

    const resolvedPhone =
      directPhone ||
      (matchedUser?.phone || matchedUser?.mobile || matchedUser?.phoneNumber || '').trim();
    const resolvedEmail = directEmail || (matchedUser?.email || '').trim();

    const matchedService = services.find(
      (s) =>
        s.id === apt.serviceId ||
        apt.serviceName?.toLowerCase().includes(s.name.toLowerCase())
    );
    const serviceTotal =
      Number(apt.servicePrice) || Number(raw.totalAmount) || matchedService?.price || 0;
    const advance = Number(apt.advancePaid) || 0;
    const balance =
      apt.remainingBalance !== undefined && Number(apt.servicePrice) > 0
        ? Number(apt.remainingBalance)
        : Math.max(0, serviceTotal - advance);

    return {
      phone: resolvedPhone,
      email: resolvedEmail,
      serviceTotal,
      advance,
      balance,
    };
  };

  const filtered = appointments.filter((apt) => {
    const q = search.toLowerCase();
    const contact = resolveContact(apt);
    const matchesSearch =
      apt.customerName.toLowerCase().includes(q) ||
      contact.email.toLowerCase().includes(q) ||
      contact.phone.toLowerCase().includes(q) ||
      apt.id.toLowerCase().includes(q);
    const matchesDate = !dateFilter || apt.date === dateFilter;
    const matchesService = serviceFilter === 'all' || apt.serviceId === serviceFilter;
    const matchesStatus = statusFilter === 'all' || apt.bookingStatus === statusFilter;
    return matchesSearch && matchesDate && matchesService && matchesStatus;
  });

  const handleStatusChange = async (apt: Appointment, nextStatus: BookingStatus) => {
    const mongoId = getMongoId(apt);
    try {
      await fetch(`${API_APPOINTMENTS}/${encodeURIComponent(mongoId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          bookingStatus: nextStatus,
        }),
      });
    } catch (err) {
      console.warn('Could not persist status update to backend:', err);
    }
    onUpdateStatus(apt.id, nextStatus);
  };

  const openReschedule = (apt: Appointment) => {
    setRescheduleTarget(apt);
    setNewDate(apt.date);
    setNewTimeSlot(apt.timeSlot);
    setRescheduleError('');
  };

  const handleRescheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    if (!newDate || !newTimeSlot) {
      setRescheduleError('Select both a new date and an available time slot.');
      return;
    }

    const bookedCount = appointments.filter(
      (a) =>
        a.id !== rescheduleTarget.id &&
        a.date === newDate &&
        a.timeSlot === newTimeSlot &&
        a.bookingStatus !== 'Cancelled'
    ).length;

    if (bookedCount >= maxCapacityPerSlot) {
      setRescheduleError(
        `The ${newTimeSlot} slot on ${formatDisplayDate(newDate)} is already at capacity (${maxCapacityPerSlot}/${maxCapacityPerSlot}).`
      );
      return;
    }

    setIsSavingReschedule(true);
    setRescheduleError('');
    const mongoId = getMongoId(rescheduleTarget);

    try {
      const res = await fetch(`${API_APPOINTMENTS}/${encodeURIComponent(mongoId)}/reschedule`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: newDate,
          timeSlot: newTimeSlot,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setRescheduleError(errData.message || 'Failed to save rescheduled date/time to MongoDB.');
        setIsSavingReschedule(false);
        return;
      }

      onReschedule(rescheduleTarget.id, newDate, newTimeSlot);
      setRescheduleTarget(null);
    } catch {
      setRescheduleError('Unable to reach backend server (https://parlour-backend-a2c7.onrender.com).');
    } finally {
      setIsSavingReschedule(false);
    }
  };

  // Generate calendar days for calendarMonth (YYYY-MM)
  const [yearStr, monthStr] = calendarMonth.split('-');
  const yearNum = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  const firstDayOffset = new Date(yearNum, monthIdx, 1).getDay();
  const daysInMonth = new Date(yearNum, monthIdx + 1, 0).getDate();

  const dayBookingsMap = new Map<string, Appointment[]>();
  appointments.forEach((apt) => {
    const list = dayBookingsMap.get(apt.date) || [];
    list.push(apt);
    dayBookingsMap.set(apt.date, list);
  });

  const selectedDayAppointments = dayBookingsMap.get(calendarSelectedDate) || [];
  const selectedContact = selectedAppointment ? resolveContact(selectedAppointment) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Appointment Management
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Review booking requests, advance payments, and reschedule client sessions.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2] w-fit">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'table'
                ? 'bg-white text-[#2B1D17] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2B1D17]'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>Table View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'calendar'
                ? 'bg-white text-[#2B1D17] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2B1D17]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendar View</span>
          </button>
        </div>
      </div>

      {viewMode === 'table' ? (
        <>
          {/* Filter Bar */}
          <div className="bg-white border border-[#E5DCD2] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8B766B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search guest, phone, ID..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by appointment date"
              className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364]"
            />

            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              aria-label="Filter by service"
              className="w-full px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364]"
            >
              <option value="all">All Services</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
                aria-label="Filter by booking status"
                className="flex-1 px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364]"
              >
                <option value="all">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              {(search || dateFilter || serviceFilter !== 'all' || statusFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setDateFilter('');
                    setServiceFilter('all');
                    setStatusFilter('all');
                  }}
                  className="px-3 py-2 text-xs font-medium text-[#9B6364] hover:text-[#2B1D17] whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Appointments Table */}
          {filtered.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No appointments found"
              description="No bookings match your current date, service, or status filters."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setDateFilter('');
                setServiceFilter('all');
                setStatusFilter('all');
              }}
            />
          ) : (
            <div className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EFE7DF] bg-[#FAF7F4] text-[11px] font-medium text-[#78655B]">
                      <th className="py-3 px-4">Guest & Contact</th>
                      <th className="py-3 px-4">Service</th>
                      <th className="py-3 px-4">Date & Slot</th>
                      <th className="py-3 px-4 text-right">Advance / Due</th>
                      <th className="py-3 px-4">Payment</th>
                      <th className="py-3 px-4">Booking</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE7DF] text-sm">
                    {filtered.map((apt) => {
                      const contact = resolveContact(apt);
                      return (
                        <tr key={apt.id} className="hover:bg-[#FAF7F4]/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#2B1D17]">{apt.customerName}</p>
                            <p className="text-xs text-[#78655B] font-mono">
                              {apt.id} {contact.phone ? `· ${contact.phone}` : ''}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[#5A473E] max-w-[210px]">
                            <p className="truncate font-medium text-[#2B1D17]">{apt.serviceName}</p>
                            <p className="text-[#8B766B] truncate">
                              {contact.email || 'Registered Client'}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#5A473E] whitespace-nowrap">
                            <p className="text-[#2B1D17] font-medium">
                              {formatDisplayDate(apt.date)}
                            </p>
                            <p className="text-[#78655B]">{apt.timeSlot}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs whitespace-nowrap">
                            <p className="text-[#216142]">
                              +{formatCurrency(contact.advance, currencySymbol)}
                            </p>
                            <p className="text-[#78655B]">
                              Due {formatCurrency(contact.balance, currencySymbol)}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={apt.paymentStatus} />
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={apt.bookingStatus} />
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setSelectedAppointment(apt)}
                                title="View full appointment details"
                                className="p-1.5 rounded-lg text-[#5A473E] border border-[#E5DCD2] bg-white hover:bg-[#F5EFE9]"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {apt.bookingStatus === 'Pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(apt, 'Confirmed')}
                                  title="Confirm booking"
                                  className="p-1.5 rounded-lg text-[#216142] border border-[#CBE3D4] bg-[#EFF7F2] hover:bg-[#DCF0E4]"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {apt.bookingStatus === 'Confirmed' && (
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(apt, 'Completed')}
                                  className="px-2 py-1 text-xs font-medium text-[#216142] border border-[#CBE3D4] bg-[#EFF7F2] rounded-lg hover:bg-[#DCF0E4]"
                                >
                                  Complete
                                </button>
                              )}

                              {(apt.bookingStatus === 'Pending' ||
                                apt.bookingStatus === 'Confirmed') && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openReschedule(apt)}
                                    title="Reschedule appointment"
                                    className="p-1.5 rounded-lg text-[#5A473E] border border-[#E5DCD2] bg-white hover:bg-[#F5EFE9]"
                                  >
                                    <CalendarClock className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setCancelTarget(apt)}
                                    title="Cancel booking"
                                    className="p-1.5 rounded-lg text-[#9E3B42] border border-[#EBCBD0] bg-[#FCF0F1] hover:bg-[#F7E0E2]"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Interactive Appointment Calendar View */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 bg-white border border-[#E5DCD2] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold font-editorial text-[#2B1D17]">
                {new Date(`${calendarMonth}-01T00:00:00`).toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
              <input
                type="month"
                value={calendarMonth}
                onChange={(e) => setCalendarMonth(e.target.value)}
                className="px-3 py-1.5 text-xs font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-[#78655B] mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: firstDayOffset }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-20 rounded-lg bg-[#FAF7F4]/50" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const iso = `${calendarMonth}-${String(dayNum).padStart(2, '0')}`;
                const dayApts = (dayBookingsMap.get(iso) || []).filter(
                  (a) => a.bookingStatus !== 'Cancelled'
                );
                const isSelected = calendarSelectedDate === iso;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => setCalendarSelectedDate(iso)}
                    className={`h-20 p-2 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                      isSelected
                        ? 'border-[#3D2720] bg-[#FAF7F4]'
                        : 'border-[#EFE7DF] bg-white hover:bg-[#FAF7F4]'
                    }`}
                  >
                    <span className="text-xs font-mono tabular-nums font-medium text-[#2B1D17]">
                      {dayNum}
                    </span>
                    {dayApts.length > 0 && (
                      <span className="text-[11px] font-mono tabular-nums text-[#9B6364] font-medium">
                        {dayApts.length} {dayApts.length === 1 ? 'booking' : 'bookings'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="xl:col-span-5 bg-white border border-[#E5DCD2] rounded-xl p-5 space-y-4">
            <div className="border-b border-[#EFE7DF] pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold font-editorial text-[#2B1D17]">
                  {formatDisplayDate(calendarSelectedDate)}
                </h3>
                <p className="text-xs text-[#78655B]">
                  {selectedDayAppointments.length} scheduled appointment(s)
                </p>
              </div>
            </div>

            {selectedDayAppointments.length === 0 ? (
              <p className="text-sm text-[#78655B] py-8 text-center">
                No appointments scheduled for this date.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="p-3.5 rounded-lg border border-[#E5DCD2] bg-[#FAF7F4] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-[#2B1D17]">{apt.customerName}</p>
                        <p className="text-xs text-[#6B5B53]">{apt.serviceName}</p>
                      </div>
                      <StatusBadge status={apt.bookingStatus} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#78655B] font-mono tabular-nums pt-1 border-t border-[#E5DCD2]">
                      <span>{apt.timeSlot}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedAppointment(apt)}
                          className="font-sans font-medium text-[#9B6364] hover:text-[#2B1D17]"
                        >
                          Details
                        </button>
                        {apt.bookingStatus !== 'Cancelled' && apt.bookingStatus !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => openReschedule(apt)}
                            className="font-sans font-medium text-[#3D2720] hover:underline"
                          >
                            Reschedule
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Full Appointment Details Modal */}
      <Modal
        open={Boolean(selectedAppointment)}
        onClose={() => setSelectedAppointment(null)}
        title={`Appointment · ${selectedAppointment?.id || ''}`}
        subtitle={
          selectedAppointment
            ? `${formatDisplayDate(selectedAppointment.date)} at ${selectedAppointment.timeSlot}`
            : ''
        }
        maxWidthClass="max-w-lg"
        footer={
          <button
            type="button"
            onClick={() => setSelectedAppointment(null)}
            className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
          >
            Close
          </button>
        }
      >
        {selectedAppointment && selectedContact && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-[#EFE7DF]">
              <div>
                <p className="text-xs text-[#78655B]">Client Name</p>
                <p className="font-medium text-[#2B1D17]">{selectedAppointment.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-[#78655B]">Phone Number</p>
                <p className="font-mono text-[#2B1D17]">
                  {selectedContact.phone || 'Not provided'}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-[#78655B]">Email</p>
                <p className="text-[#2B1D17]">
                  {selectedContact.email || 'Not provided'}
                </p>
              </div>
            </div>

            <div className="space-y-2 pb-3 border-b border-[#EFE7DF]">
              <p className="text-xs text-[#78655B]">Selected Service</p>
              <p className="font-medium text-[#2B1D17]">{selectedAppointment.serviceName}</p>
              <div className="flex items-center gap-3 pt-1">
                <StatusBadge status={selectedAppointment.bookingStatus} />
                <StatusBadge status={selectedAppointment.paymentStatus} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 font-mono tabular-nums">
              <div>
                <p className="text-xs font-sans text-[#78655B]">Service Total</p>
                <p className="font-semibold text-[#2B1D17]">
                  {formatCurrency(selectedContact.serviceTotal, currencySymbol)}
                </p>
              </div>
              <div>
                <p className="text-xs font-sans text-[#78655B]">Advance Paid</p>
                <p className="font-semibold text-[#216142]">
                  {formatCurrency(selectedContact.advance, currencySymbol)}
                </p>
              </div>
              <div>
                <p className="text-xs font-sans text-[#78655B]">Balance Due</p>
                <p className="font-semibold text-[#2B1D17]">
                  {formatCurrency(selectedContact.balance, currencySymbol)}
                </p>
              </div>
            </div>

            {selectedAppointment.notes && (
              <div className="p-3 rounded-lg bg-[#FAF7F4] border border-[#E5DCD2]">
                <p className="text-xs font-medium text-[#5A473E]">Booking Notes</p>
                <p className="text-xs text-[#6B5B53] mt-1">{selectedAppointment.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reschedule Appointment Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Appointment"
        subtitle={
          rescheduleTarget
            ? `${rescheduleTarget.customerName} · ${rescheduleTarget.serviceName}`
            : ''
        }
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRescheduleTarget(null)}
              className="px-4 py-2 text-sm font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="reschedule-form"
              disabled={isSavingReschedule}
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-60"
            >
              {isSavingReschedule ? 'Saving...' : 'Confirm Reschedule'}
            </button>
          </>
        }
      >
        <form id="reschedule-form" onSubmit={handleRescheduleSubmit} className="space-y-4">
          {rescheduleError && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {rescheduleError}
            </p>
          )}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">New Appointment Date</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">
              Select Available Time Slot
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DEFAULT_TIME_SLOTS.map((slot) => {
                const count = appointments.filter(
                  (a) =>
                    a.id !== rescheduleTarget?.id &&
                    a.date === newDate &&
                    a.timeSlot === slot &&
                    a.bookingStatus !== 'Cancelled'
                ).length;
                const full = count >= maxCapacityPerSlot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={full}
                    onClick={() => setNewTimeSlot(slot)}
                    className={`px-3 py-2 rounded-lg border text-xs font-mono tabular-nums flex items-center justify-between transition-colors ${
                      newTimeSlot === slot
                        ? 'bg-[#3D2720] text-white border-[#3D2720]'
                        : full
                          ? 'bg-[#F4EFE9] text-[#9D8B81] border-[#E5DCD2] cursor-not-allowed'
                          : 'bg-[#FAF7F4] text-[#2B1D17] border-[#DED3C8] hover:bg-[#F5EFE9]'
                    }`}
                  >
                    <span>{slot}</span>
                    <span>
                      {count}/{maxCapacityPerSlot}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            handleStatusChange(cancelTarget, 'Cancelled');
            setCancelTarget(null);
          }
        }}
        title="Cancel Client Appointment?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.customerName}'s ${cancelTarget.serviceName} session on ${formatDisplayDate(cancelTarget.date)}?`
            : ''
        }
        confirmLabel="Yes, Cancel Booking"
      />
    </div>
  );
};