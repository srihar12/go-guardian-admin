import React, { useState } from 'react';
import { Eye, Pencil, Plus, Search, Users } from 'lucide-react';
import { Appointment, Customer, PaymentRecord } from '../../types/salon';
import { formatCurrency, formatDisplayDate } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';

interface CustomersViewProps {
  customers: Customer[];
  appointments: Appointment[];
  payments: PaymentRecord[];
  currencySymbol: string;
  onSaveCustomer: (customer: Customer, isNew: boolean) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  appointments,
  payments,
  currencySymbol,
  onSaveCustomer,
}) => {
  const [search, setSearch] = useState('');
  const [profileTarget, setProfileTarget] = useState<Customer | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'appointments' | 'payments'>('overview');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (cust: Customer) => {
    setEditing(cust);
    setName(cust.name);
    setEmail(cust.email);
    setPhone(cust.phone);
    setNotes(cust.notes || '');
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Customer full name is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Valid email address is required.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setFormError('Valid mobile number is required.');
      return;
    }

    const payload: Customer = {
      id: editing ? editing.id : `cust-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      totalAppointments: editing ? editing.totalAppointments : 0,
      totalPaid: editing ? editing.totalPaid : 0,
      lastAppointment: editing ? editing.lastAppointment : '2026-11-21',
      joinedDate: editing ? editing.joinedDate : '2026-11-21',
      notes: notes.trim() || undefined,
    };

    onSaveCustomer(payload, !editing);
    setFormOpen(false);
  };

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  const clientAppointments = profileTarget
    ? appointments.filter((a) => a.customerId === profileTarget.id)
    : [];
  const clientPayments = profileTarget
    ? payments.filter((p) => p.customerId === profileTarget.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Customer Directory
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Inspect registered clients, service preferences, visit counts, and payment history.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-[#E5DCD2] rounded-xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#8B766B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer name, email, or mobile..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No customers found"
          description="No client profiles matched your search query."
          actionLabel="Add Customer"
          onAction={openCreate}
        />
      ) : (
        <div className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE7DF] bg-[#FAF7F4] text-[11px] font-medium text-[#78655B]">
                  <th className="py-3 px-5">Customer</th>
                  <th className="py-3 px-4">Mobile Number</th>
                  <th className="py-3 px-4 text-right">Appointments</th>
                  <th className="py-3 px-4 text-right">Total Paid</th>
                  <th className="py-3 px-4">Last Appointment</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DF] text-sm">
                {filtered.map((cust) => (
                  <tr key={cust.id} className="hover:bg-[#FAF7F4]/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <p className="font-medium text-[#2B1D17]">{cust.name}</p>
                      <p className="text-xs text-[#78655B]">{cust.email}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#5A473E] whitespace-nowrap">
                      {cust.phone}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#2B1D17]">
                      {cust.totalAppointments}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium text-[#2B1D17] whitespace-nowrap">
                      {formatCurrency(cust.totalPaid, currencySymbol)}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#5A473E] whitespace-nowrap">
                      {formatDisplayDate(cust.lastAppointment)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileTarget(cust);
                            setProfileTab('overview');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(cust)}
                          aria-label={`Edit ${cust.name}`}
                          className="p-1.5 rounded-lg text-[#5A473E] border border-[#E5DCD2] bg-white hover:bg-[#F5EFE9]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Profile Modal with History Tabs */}
      <Modal
        open={Boolean(profileTarget)}
        onClose={() => setProfileTarget(null)}
        title={profileTarget?.name || ''}
        subtitle={profileTarget ? `${profileTarget.email} · ${profileTarget.phone}` : ''}
        maxWidthClass="max-w-2xl"
        footer={
          <button
            type="button"
            onClick={() => setProfileTarget(null)}
            className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
          >
            Close
          </button>
        }
      >
        {profileTarget && (
          <div className="space-y-5">
            <div className="flex items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2] w-fit">
              {(
                [
                  { id: 'overview', label: 'Profile Overview' },
                  { id: 'appointments', label: `Appointments (${clientAppointments.length})` },
                  { id: 'payments', label: `Payments (${clientPayments.length})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setProfileTab(t.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    profileTab === t.id
                      ? 'bg-white text-[#2B1D17] shadow-xs'
                      : 'text-[#6B5B53] hover:text-[#2B1D17]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {profileTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAF7F4] border border-[#E5DCD2]">
                  <div>
                    <p className="text-xs text-[#78655B]">Total Visits</p>
                    <p className="text-lg font-mono tabular-nums font-semibold text-[#2B1D17]">
                      {profileTarget.totalAppointments}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#78655B]">Lifetime Spend</p>
                    <p className="text-lg font-mono tabular-nums font-semibold text-[#2B1D17]">
                      {formatCurrency(profileTarget.totalPaid, currencySymbol)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#78655B]">Member Since</p>
                    <p className="text-sm font-mono tabular-nums font-medium text-[#2B1D17] mt-1">
                      {formatDisplayDate(profileTarget.joinedDate)}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#E5DCD2] bg-white">
                  <p className="text-xs font-medium text-[#5A473E]">Stylist &amp; Allergy Notes</p>
                  <p className="text-sm text-[#6B5B53] mt-1">
                    {profileTarget.notes || 'No specific sensitivities or preferences recorded.'}
                  </p>
                </div>
              </div>
            )}

            {profileTab === 'appointments' && (
              <div className="space-y-2.5">
                {clientAppointments.length === 0 ? (
                  <p className="text-sm text-[#78655B] py-6 text-center">
                    No appointments recorded for this client yet.
                  </p>
                ) : (
                  clientAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className="p-3.5 rounded-lg border border-[#E5DCD2] bg-[#FAF7F4] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#2B1D17]">{apt.serviceName}</p>
                        <p className="text-xs font-mono text-[#78655B] mt-0.5">
                          {apt.id} · {formatDisplayDate(apt.date)} at {apt.timeSlot}
                        </p>
                      </div>
                      <StatusBadge status={apt.bookingStatus} />
                    </div>
                  ))
                )}
              </div>
            )}

            {profileTab === 'payments' && (
              <div className="space-y-2.5">
                {clientPayments.length === 0 ? (
                  <p className="text-sm text-[#78655B] py-6 text-center">
                    No payment records associated with this client yet.
                  </p>
                ) : (
                  clientPayments.map((pay) => (
                    <div
                      key={pay.id}
                      className="p-3.5 rounded-lg border border-[#E5DCD2] bg-[#FAF7F4] flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#2B1D17]">{pay.serviceName}</p>
                        <p className="text-xs font-mono text-[#78655B] mt-0.5">
                          {pay.transactionId} · {pay.paymentMethod} · {pay.paymentDate}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-sm font-mono tabular-nums font-semibold text-[#2B1D17]">
                          {formatCurrency(pay.amountPaid, currencySymbol)}
                        </p>
                        <StatusBadge status={pay.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add / Edit Customer Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Customer · ${editing.name}` : 'Add Customer'}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="customer-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
            >
              {editing ? 'Save Changes' : 'Create Profile'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Full Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Meenakshi Iyer"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@example.com"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Mobile Number *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98200 11223"
              className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Preferences / Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Skin sensitivities, preferred stylist, beverage..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
