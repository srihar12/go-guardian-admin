import React, { useState } from 'react';
import { ArrowUpRight, CalendarDays, ImagePlus, Percent, Plus } from 'lucide-react';
import {
  Appointment,
  Customer,
  NavSection,
  PaymentRecord,
} from '../../types/salon';
import { MONTHLY_CHART_DATA, WEEKLY_CHART_DATA } from '../../data/mockData';
import { formatCurrency, formatDisplayDate } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

interface DashboardViewProps {
  appointments: Appointment[];
  customers: Customer[];
  payments: PaymentRecord[];
  currencySymbol: string;
  onNavigate: (section: NavSection) => void;
  onQuickAction: (action: 'add-service' | 'create-offer' | 'add-gallery') => void;
  onConfirmAppointment: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  appointments,
  customers,
  payments,
  currencySymbol,
  onNavigate,
  onQuickAction,
  onConfirmAppointment,
}) => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const todayDate = '2026-11-21';
  const todayAppointments = appointments.filter((a) => a.date === todayDate).length;
  const pendingCount = appointments.filter((a) => a.bookingStatus === 'Pending').length;
  const completedCount = appointments.filter((a) => a.bookingStatus === 'Completed').length;
  const cancelledCount = appointments.filter((a) => a.bookingStatus === 'Cancelled').length;
  const totalRevenue = payments
    .filter((p) => p.status === 'Successful')
    .reduce((sum, p) => sum + p.amountPaid, 0);

  const chartData = timeframe === 'weekly' ? WEEKLY_CHART_DATA : MONTHLY_CHART_DATA;
  const maxBookings = Math.max(...chartData.map((d) => d.appointments), 1);
  const maxRevenue = Math.max(...chartData.map((d) => d.revenue), 1);

  const summaryItems = [
    {
      label: 'Appointments Today',
      value: String(todayAppointments),
      detail: `${todayDate} schedule`,
    },
    {
      label: 'Total Customers',
      value: String(customers.length),
      detail: 'Registered profiles',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(totalRevenue, currencySymbol),
      detail: 'Settled payments',
    },
    {
      label: 'Pending',
      value: String(pendingCount),
      detail: 'Awaiting confirmation',
    },
    {
      label: 'Completed',
      value: String(completedCount),
      detail: 'Rituals fulfilled',
    },
    {
      label: 'Cancelled',
      value: String(cancelledCount),
      detail: 'Includes refunded slots',
    },
  ];

  // Build SVG path for revenue area chart
  const svgW = 540;
  const svgH = 190;
  const padX = 28;
  const padY = 20;
  const usableW = svgW - padX * 2;
  const usableH = svgH - padY * 2;

  const revPoints = chartData.map((d, idx) => {
    const x = padX + (idx / Math.max(chartData.length - 1, 1)) * usableW;
    const y = padY + usableH - (d.revenue / maxRevenue) * usableH;
    return { x, y, ...d };
  });

  const linePath = revPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${revPoints[revPoints.length - 1].x.toFixed(1)} ${(
    padY + usableH
  ).toFixed(1)} L ${revPoints[0].x.toFixed(1)} ${(padY + usableH).toFixed(1)} Z`;

  return (
    <div className="space-y-6">
      {/* Page Title & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17] text-balance">
            Studio Overview
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Daily bookings, settled revenue, and live studio operations for November 21, 2026.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onQuickAction('add-service')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Service</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('create-offer')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2B1D17] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9] transition-colors whitespace-nowrap shrink-0"
          >
            <Percent className="w-3.5 h-3.5 text-[#9B6364]" />
            <span>Create Offer</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2B1D17] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9] transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarDays className="w-3.5 h-3.5 text-[#9B6364]" />
            <span>View Appointments</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAction('add-gallery')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2B1D17] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9] transition-colors whitespace-nowrap shrink-0"
          >
            <ImagePlus className="w-3.5 h-3.5 text-[#9B6364]" />
            <span>Add Gallery Image</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Grid (6 metrics, hairline divided, zero nested card clutter) */}
      <section
        aria-label="Key studio metrics"
        className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 bg-white border border-[#E5DCD2] rounded-xl divide-y md:divide-y-0 md:divide-x divide-[#EFE7DF] overflow-hidden"
      >
        {summaryItems.map((item) => (
          <div key={item.label} className="p-4 sm:p-5 flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-[#78655B]">{item.label}</span>
            <span className="text-2xl font-semibold text-[#2B1D17] font-mono tabular-nums tracking-tight">
              {item.value}
            </span>
            <span className="text-[11px] text-[#8B766B]">{item.detail}</span>
          </div>
        ))}
      </section>

      {/* Analytics Row: Appointment Bookings & Revenue Curves */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Appointment Statistics & Bookings */}
        <section className="xl:col-span-6 bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-lg font-semibold font-editorial text-[#2B1D17]">
                Appointment Statistics
              </h3>
              <p className="text-xs text-[#78655B]">
                Completed vs. total bookings ({timeframe === 'weekly' ? 'this week' : 'last 6 months'})
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2]">
              <button
                type="button"
                onClick={() => setTimeframe('weekly')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  timeframe === 'weekly'
                    ? 'bg-white text-[#2B1D17] shadow-xs'
                    : 'text-[#6B5B53] hover:text-[#2B1D17]'
                }`}
              >
                Weekly
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('monthly')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  timeframe === 'monthly'
                    ? 'bg-white text-[#2B1D17] shadow-xs'
                    : 'text-[#6B5B53] hover:text-[#2B1D17]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-48 pt-4 pb-2 border-b border-[#EFE7DF]">
            {chartData.map((entry, idx) => {
              const totalPct = Math.round((entry.appointments / maxBookings) * 100);
              const compPct = Math.round((entry.completed / maxBookings) * 100);
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={entry.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex flex-col items-center h-full justify-end gap-2 group relative cursor-default"
                >
                  {isHovered && (
                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-[#2B1D17] text-[#FAF7F4] text-[11px] font-mono tabular-nums px-2 py-1 rounded whitespace-nowrap z-10 shadow-sm">
                      {entry.appointments} total · {entry.completed} done
                    </div>
                  )}
                  <div className="w-full max-w-[38px] h-full flex items-end justify-center gap-1">
                    <div
                      className="w-1/2 bg-[#EBD5D5] rounded-t transition-all duration-200"
                      style={{ height: `${Math.max(totalPct, 8)}%` }}
                      title={`${entry.appointments} bookings`}
                    />
                    <div
                      className="w-1/2 bg-[#9B6364] rounded-t transition-all duration-200"
                      style={{ height: `${Math.max(compPct, 6)}%` }}
                      title={`${entry.completed} completed`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-6 gap-3 pt-2.5 text-center">
            {chartData.map((entry) => (
              <div key={entry.label}>
                <p className="text-xs font-medium text-[#5A473E]">{entry.label}</p>
                <p className="text-[11px] font-mono tabular-nums text-[#8B766B]">
                  {entry.appointments}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-5 mt-4 pt-3 border-t border-[#EFE7DF] text-xs text-[#6B5B53]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#EBD5D5] inline-block" />
              Total Bookings
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#9B6364] inline-block" />
              Completed Appointments
            </span>
          </div>
        </section>

        {/* Revenue Statistics */}
        <section className="xl:col-span-6 bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="text-lg font-semibold font-editorial text-[#2B1D17]">
                Revenue Statistics
              </h3>
              <p className="text-xs text-[#78655B]">
                Gross service revenue trend ({timeframe === 'weekly' ? 'daily view' : 'monthly view'})
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold font-mono tabular-nums text-[#2B1D17]">
                {formatCurrency(
                  chartData.reduce((acc, d) => acc + d.revenue, 0),
                  currencySymbol
                )}
              </p>
              <p className="text-[11px] text-[#216142]">+14.2% vs prior period</p>
            </div>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-48 overflow-visible"
              role="img"
              aria-label="Revenue trend chart"
            >
              <defs>
                <linearGradient id="velourRevFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B57C7D" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#B57C7D" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padY + usableH * (1 - ratio);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={svgW - padX}
                    y1={y}
                    y2={y}
                    stroke="#EFE7DF"
                    strokeDasharray="3 3"
                  />
                );
              })}

              <path d={areaPath} fill="url(#velourRevFill)" />
              <path
                d={linePath}
                fill="none"
                stroke="#3D2720"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {revPoints.map((pt) => (
                <g key={pt.label}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#FFFFFF" stroke="#9B6364" strokeWidth="2" />
                  <text
                    x={pt.x}
                    y={svgH - 2}
                    textAnchor="middle"
                    className="fill-[#78655B] text-[10px]"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-[#EFE7DF] text-xs">
            <div>
              <p className="text-[#78655B]">Avg. Ticket</p>
              <p className="font-mono tabular-nums font-medium text-[#2B1D17] mt-0.5">
                {formatCurrency(4850, currencySymbol)}
              </p>
            </div>
            <div>
              <p className="text-[#78655B]">Bridal Share</p>
              <p className="font-mono tabular-nums font-medium text-[#2B1D17] mt-0.5">42%</p>
            </div>
            <div>
              <p className="text-[#78655B]">Advance Collected</p>
              <p className="font-mono tabular-nums font-medium text-[#2B1D17] mt-0.5">78%</p>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Appointments Table */}
      <section className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EFE7DF] flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold font-editorial text-[#2B1D17]">
              Recent Appointments
            </h3>
            <p className="text-xs text-[#78655B]">
              Latest client bookings requiring confirmation or check-in
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#9B6364] hover:text-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
          >
            <span>All appointments</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFE7DF] bg-[#FAF7F4] text-[11px] font-medium text-[#78655B]">
                <th className="py-3 px-5">Customer</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Time Slot</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4">Booking Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE7DF] text-sm">
              {appointments.slice(0, 6).map((apt) => (
                <tr key={apt.id} className="hover:bg-[#FAF7F4]/70 transition-colors">
                  <td className="py-3 px-5">
                    <p className="font-medium text-[#2B1D17]">{apt.customerName}</p>
                    <p className="text-xs font-mono text-[#8B766B]">{apt.id}</p>
                  </td>
                  <td className="py-3 px-4 text-[#5A473E] max-w-[240px] truncate">
                    {apt.serviceName}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#5A473E] whitespace-nowrap">
                    {formatDisplayDate(apt.date)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#5A473E] whitespace-nowrap">
                    {apt.timeSlot}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={apt.paymentStatus} />
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={apt.bookingStatus} />
                  </td>
                  <td className="py-3 px-5 text-right whitespace-nowrap">
                    {apt.bookingStatus === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => onConfirmAppointment(apt.id)}
                        className="px-2.5 py-1 text-xs font-medium text-white bg-[#3D2720] rounded-md hover:bg-[#2B1D17] transition-colors"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate('appointments')}
                        className="text-xs font-medium text-[#9B6364] hover:text-[#2B1D17]"
                      >
                        Details
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
