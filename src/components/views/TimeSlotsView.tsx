import React, { useState } from 'react';
import { CalendarOff, CheckCircle2, Lock, Plus, Trash2, Unlock } from 'lucide-react';
import {
  Appointment,
  BlockedDate,
  DisabledSlot,
  SalonSettings,
} from '../../types/salon';
import { DEFAULT_TIME_SLOTS } from '../../data/mockData';
import { formatDisplayDate } from '../../utils/format';
import { Modal } from '../ui/Modal';

interface TimeSlotsViewProps {
  appointments: Appointment[];
  blockedDates: BlockedDate[];
  disabledSlots: DisabledSlot[];
  settings: SalonSettings;
  onToggleSlotDisabled: (date: string, timeSlot: string) => void;
  onAddBlockedDate: (blocked: BlockedDate) => void;
  onRemoveBlockedDate: (id: string) => void;
  onUpdateSlotConfig: (durationMinutes: number, maxCapacity: number) => void;
}

export const TimeSlotsView: React.FC<TimeSlotsViewProps> = ({
  appointments,
  blockedDates,
  disabledSlots,
  settings,
  onToggleSlotDisabled,
  onAddBlockedDate,
  onRemoveBlockedDate,
  onUpdateSlotConfig,
}) => {
  const [selectedDate, setSelectedDate] = useState('2026-11-21');
  const [calendarMonth, setCalendarMonth] = useState('2026-11');

  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [blockDateInput, setBlockDateInput] = useState('2026-11-28');
  const [blockReason, setBlockReason] = useState('');
  const [blockError, setBlockError] = useState('');

  const [durationInput, setDurationInput] = useState(String(settings.slotDurationMinutes));
  const [capacityInput, setCapacityInput] = useState(String(settings.maxCapacityPerSlot));

  const [yearStr, monthStr] = calendarMonth.split('-');
  const yearNum = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  const firstDayOffset = new Date(yearNum, monthIdx, 1).getDay();
  const daysInMonth = new Date(yearNum, monthIdx + 1, 0).getDate();

  const isDateBlocked = (iso: string) => blockedDates.some((b) => b.date === iso);
  const blockedEntryForSelected = blockedDates.find((b) => b.date === selectedDate);

  const getDaySlotSummary = (iso: string) => {
    if (isDateBlocked(iso)) return 'blocked';
    const dayDate = new Date(`${iso}T00:00:00`);
    const dayName = dayDate.toLocaleDateString('en-US', { weekday: 'long' });
    const workingConfig = settings.workingDays.find((w) => w.day === dayName);
    if (workingConfig && !workingConfig.isOpen) return 'holiday';

    const activeApts = appointments.filter(
      (a) => a.date === iso && a.bookingStatus !== 'Cancelled'
    ).length;
    const totalDayCap = DEFAULT_TIME_SLOTS.length * settings.maxCapacityPerSlot;
    if (activeApts >= totalDayCap) return 'full';
    if (activeApts > 0) return 'partial';
    return 'open';
  };

  const handleAddBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBlockError('');
    if (!blockDateInput) {
      setBlockError('Select a date to block.');
      return;
    }
    if (!blockReason.trim()) {
      setBlockError('Please note a reason (e.g., Public Holiday or Staff Training).');
      return;
    }
    if (isDateBlocked(blockDateInput)) {
      setBlockError('This date is already blocked.');
      return;
    }
    onAddBlockedDate({
      id: `blk-${Date.now()}`,
      date: blockDateInput,
      reason: blockReason.trim(),
    });
    setBlockReason('');
    setBlockModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Time Slot &amp; Capacity Management
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Monitor {settings.maxCapacityPerSlot}-guest capacity per slot, disable windows manually, and block studio holidays.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setBlockDateInput(selectedDate);
            setBlockReason('');
            setBlockError('');
            setBlockModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Block Date</span>
        </button>
      </div>

      {/* Quick Slot Policy Controls */}
      <div className="bg-white border border-[#E5DCD2] rounded-xl p-4 sm:p-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#5A473E]">Slot Duration</label>
            <select
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              className="px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg font-mono"
            >
              <option value="45">45 mins</option>
              <option value="60">60 mins</option>
              <option value="90">90 mins</option>
              <option value="120">120 mins</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-medium text-[#5A473E]">
              Max Guests Per Slot
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={capacityInput}
              onChange={(e) => setCapacityInput(e.target.value)}
              className="w-28 px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg font-mono tabular-nums"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateSlotConfig(
                Math.max(30, Number(durationInput) || 90),
                Math.max(1, Number(capacityInput) || 3)
              )
            }
            className="px-4 py-2 text-sm font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
          >
            Apply Slot Rules
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#6B5B53]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#EFF7F2] border border-[#CBE3D4]" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#FDF6EB] border border-[#EED9B8]" />
            Bookings Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-[#FCF0F1] border border-[#EBCBD0]" />
            Blocked / Holiday
          </span>
        </div>
      </div>

      {/* Main Split: Monthly Calendar + Selected Date Slot Capacity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-6 bg-white border border-[#E5DCD2] rounded-xl p-5">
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
              <div key={`empty-${idx}`} className="h-16 rounded-lg bg-[#FAF7F4]/40" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${calendarMonth}-${String(dayNum).padStart(2, '0')}`;
              const status = getDaySlotSummary(iso);
              const isSelected = selectedDate === iso;

              let bgStyle = 'bg-[#EFF7F2]/60 border-[#CBE3D4] text-[#2B1D17]';
              if (status === 'blocked' || status === 'holiday') {
                bgStyle = 'bg-[#FCF0F1] border-[#EBCBD0] text-[#9E3B42]';
              } else if (status === 'partial') {
                bgStyle = 'bg-[#FDF6EB] border-[#EED9B8] text-[#2B1D17]';
              } else if (status === 'full') {
                bgStyle = 'bg-[#EBD5D5] border-[#B57C7D] text-[#2B1D17]';
              }

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={`h-16 p-2 rounded-lg border text-left flex flex-col justify-between transition-all ${bgStyle} ${
                    isSelected ? 'ring-2 ring-[#3D2720] ring-offset-1' : ''
                  }`}
                >
                  <span className="text-xs font-mono tabular-nums font-medium">{dayNum}</span>
                  <span className="text-[10px] truncate capitalize">
                    {status === 'holiday' ? 'Weekly Off' : status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Slot Breakdown */}
        <div className="xl:col-span-6 bg-white border border-[#E5DCD2] rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#EFE7DF]">
            <div>
              <h3 className="text-xl font-semibold font-editorial text-[#2B1D17]">
                Slots for {formatDisplayDate(selectedDate)}
              </h3>
              <p className="text-xs text-[#78655B]">
                Capacity capped at {settings.maxCapacityPerSlot} customers per time window
              </p>
            </div>
            {blockedEntryForSelected && (
              <button
                type="button"
                onClick={() => onRemoveBlockedDate(blockedEntryForSelected.id)}
                className="px-3 py-1.5 text-xs font-medium text-[#216142] bg-[#EFF7F2] border border-[#CBE3D4] rounded-lg hover:bg-[#DCF0E4]"
              >
                Unblock Date
              </button>
            )}
          </div>

          {blockedEntryForSelected ? (
            <div className="p-6 rounded-xl bg-[#FCF0F1] border border-[#EBCBD0] text-center space-y-2">
              <CalendarOff className="w-6 h-6 text-[#9E3B42] mx-auto" />
              <p className="text-sm font-medium text-[#9E3B42]">This date is blocked for bookings</p>
              <p className="text-xs text-[#6B5B53]">{blockedEntryForSelected.reason}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {DEFAULT_TIME_SLOTS.map((slot) => {
                const slotBookings = appointments.filter(
                  (a) =>
                    a.date === selectedDate &&
                    a.timeSlot === slot &&
                    a.bookingStatus !== 'Cancelled'
                );
                const disabled = disabledSlots.some(
                  (d) => d.date === selectedDate && d.timeSlot === slot
                );
                const bookedCount = slotBookings.length;
                const cap = settings.maxCapacityPerSlot;
                const isFull = bookedCount >= cap;

                return (
                  <div
                    key={slot}
                    className={`p-3.5 rounded-lg border transition-colors ${
                      disabled
                        ? 'bg-[#F4EFE9] border-[#DED3C8]'
                        : isFull
                          ? 'bg-[#FDF6EB]/60 border-[#EED9B8]'
                          : 'bg-[#FAF7F4] border-[#E5DCD2]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono tabular-nums font-medium text-[#2B1D17]">
                          {slot}
                        </span>
                        <span
                          className={`text-xs font-mono tabular-nums font-medium px-2 py-0.5 rounded border ${
                            disabled
                              ? 'bg-white text-[#78655B] border-[#DED3C8]'
                              : isFull
                                ? 'bg-[#FCF0F1] text-[#9E3B42] border-[#EBCBD0]'
                                : 'bg-[#EFF7F2] text-[#216142] border-[#CBE3D4]'
                          }`}
                        >
                          {bookedCount}/{cap} booked
                        </span>
                        {disabled && (
                          <span className="text-xs text-[#9E3B42] font-medium">
                            Manually Disabled
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleSlotDisabled(selectedDate, slot)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                          disabled
                            ? 'bg-white text-[#216142] border-[#CBE3D4] hover:bg-[#EFF7F2]'
                            : 'bg-white text-[#5A473E] border-[#DED3C8] hover:bg-[#F5EFE9]'
                        }`}
                      >
                        {disabled ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Enable Slot</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Disable Slot</span>
                          </>
                        )}
                      </button>
                    </div>

                    {slotBookings.length > 0 && (
                      <div className="mt-2.5 pt-2.5 border-t border-[#E5DCD2] flex flex-wrap gap-2">
                        {slotBookings.map((b) => (
                          <span
                            key={b.id}
                            className="inline-flex items-center gap-1 text-xs text-[#5A473E] bg-white px-2.5 py-1 rounded border border-[#E5DCD2]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#216142]" />
                            <span>{b.customerName}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Blocked Dates & Holidays Registry */}
      <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 space-y-3">
        <h3 className="text-lg font-semibold font-editorial text-[#2B1D17]">
          Blocked Dates &amp; Studio Holidays
        </h3>
        {blockedDates.length === 0 ? (
          <p className="text-xs text-[#78655B]">No blocked dates configured.</p>
        ) : (
          <div className="divide-y divide-[#EFE7DF]">
            {blockedDates.map((b) => (
              <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-mono tabular-nums font-medium text-[#2B1D17]">
                    {formatDisplayDate(b.date)}
                  </p>
                  <p className="text-xs text-[#6B5B53]">{b.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveBlockedDate(b.id)}
                  aria-label={`Remove blocked date ${b.date}`}
                  className="p-1.5 rounded-lg text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] hover:bg-[#F7E0E2]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Block Date Modal */}
      <Modal
        open={blockModalOpen}
        onClose={() => setBlockModalOpen(false)}
        title="Block Studio Date"
        subtitle="Prevent customer bookings on holidays or private charter days."
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setBlockModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="block-date-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
            >
              Block Date
            </button>
          </>
        }
      >
        <form id="block-date-form" onSubmit={handleAddBlockSubmit} className="space-y-4">
          {blockError && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {blockError}
            </p>
          )}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Date to Block *</label>
            <input
              type="date"
              value={blockDateInput}
              onChange={(e) => setBlockDateInput(e.target.value)}
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Reason *</label>
            <input
              type="text"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="e.g., Public Holiday / Bridal Offsite"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
