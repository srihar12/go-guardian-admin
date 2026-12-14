import React, { useState } from 'react';
import { CreditCard, Download, Eye, Search } from 'lucide-react';
import { PaymentRecord, PaymentStatus } from '../../types/salon';
import { exportToCsv, formatCurrency } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';

interface PaymentsViewProps {
  payments: PaymentRecord[];
  currencySymbol: string;
  onExportComplete: () => void;
}

export const PaymentsView: React.FC<PaymentsViewProps> = ({
  payments,
  currencySymbol,
  onExportComplete,
}) => {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>('all');
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  const filtered = payments.filter((p) => {
    const q = search.toLowerCase();
    const matchesSearch =
      p.customerName.toLowerCase().includes(q) ||
      p.appointmentId.toLowerCase().includes(q) ||
      p.transactionId.toLowerCase().includes(q) ||
      p.serviceName.toLowerCase().includes(q);
    const matchesDate = !dateFilter || p.paymentDate.startsWith(dateFilter);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesDate && matchesStatus;
  });

  const handleExport = () => {
    const headers = [
      'Payment ID',
      'Appointment ID',
      'Customer Name',
      'Service',
      'Amount',
      'Payment Date',
      'Method',
      'Transaction ID',
      'Status',
    ];
    const rows = filtered.map((p) => [
      p.id,
      p.appointmentId,
      p.customerName,
      p.serviceName,
      p.amountPaid,
      p.paymentDate,
      p.paymentMethod,
      p.transactionId,
      p.status,
    ]);
    exportToCsv('atelier-velour-payments.csv', headers, rows);
    onExportComplete();
  };

  const totalSuccessful = filtered
    .filter((p) => p.status === 'Successful')
    .reduce((sum, p) => sum + p.amountPaid, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Payment Ledger
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Track Razorpay-ready transaction IDs, advance settlements, and downloadable reports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Filters + Summary Strip */}
      <div className="bg-white border border-[#E5DCD2] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8B766B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer, txn ID, apt ID..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter payments by date"
            className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | PaymentStatus)}
            aria-label="Filter payments by status"
            className="w-full px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
          >
            <option value="all">All Statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        <div className="text-xs text-[#6B5B53] lg:pl-4 lg:border-l border-[#EFE7DF] whitespace-nowrap">
          Filtered settled:{' '}
          <span className="font-mono tabular-nums font-semibold text-[#2B1D17] text-sm">
            {formatCurrency(totalSuccessful, currencySymbol)}
          </span>
        </div>
      </div>

      {/* Payments Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No transactions found"
          description="No payment records match your search or date filter."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('');
            setDateFilter('');
            setStatusFilter('all');
          }}
        />
      ) : (
        <div className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE7DF] bg-[#FAF7F4] text-[11px] font-medium text-[#78655B]">
                  <th className="py-3 px-4">Customer &amp; Apt ID</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4 text-right">Amount Paid</th>
                  <th className="py-3 px-4">Date &amp; Method</th>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DF] text-sm">
                {filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-[#FAF7F4]/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#2B1D17]">{pay.customerName}</p>
                      <p className="text-xs font-mono text-[#8B766B]">{pay.appointmentId}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5A473E] max-w-[200px] truncate">
                      {pay.serviceName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#2B1D17] whitespace-nowrap">
                      {formatCurrency(pay.amountPaid, currencySymbol)}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5A473E] whitespace-nowrap">
                      <p className="font-mono tabular-nums">{pay.paymentDate}</p>
                      <p className="text-[#8B766B]">{pay.paymentMethod}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#5A473E] whitespace-nowrap">
                      {pay.transactionId}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={pay.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(pay)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Receipt</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment Detail Modal */}
      <Modal
        open={Boolean(selectedPayment)}
        onClose={() => setSelectedPayment(null)}
        title={`Payment Record · ${selectedPayment?.id || ''}`}
        subtitle="Razorpay gateway ledger snapshot"
        maxWidthClass="max-w-md"
        footer={
          <button
            type="button"
            onClick={() => setSelectedPayment(null)}
            className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
          >
            Close
          </button>
        }
      >
        {selectedPayment && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#FAF7F4] border border-[#E5DCD2] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#78655B]">Amount Paid</p>
                <p className="text-2xl font-mono tabular-nums font-semibold text-[#2B1D17]">
                  {formatCurrency(selectedPayment.amountPaid, currencySymbol)}
                </p>
              </div>
              <StatusBadge status={selectedPayment.status} />
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-[#EFE7DF]">
                <dt className="text-[#78655B]">Customer</dt>
                <dd className="font-medium text-[#2B1D17]">{selectedPayment.customerName}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#EFE7DF]">
                <dt className="text-[#78655B]">Appointment ID</dt>
                <dd className="font-mono text-[#2B1D17]">{selectedPayment.appointmentId}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#EFE7DF]">
                <dt className="text-[#78655B]">Service</dt>
                <dd className="font-medium text-[#2B1D17] text-right max-w-[220px]">
                  {selectedPayment.serviceName}
                </dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#EFE7DF]">
                <dt className="text-[#78655B]">Method</dt>
                <dd className="text-[#2B1D17]">{selectedPayment.paymentMethod}</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#EFE7DF]">
                <dt className="text-[#78655B]">Transaction ID</dt>
                <dd className="font-mono text-[#2B1D17]">{selectedPayment.transactionId}</dd>
              </div>
              <div className="flex justify-between py-1.5">
                <dt className="text-[#78655B]">Timestamp</dt>
                <dd className="font-mono text-[#2B1D17]">{selectedPayment.paymentDate}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
};
