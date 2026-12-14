import React, { useState } from 'react';
import { Check, Eye, EyeOff, Lock } from 'lucide-react';
import { SalonSettings } from '../../types/salon';
import { ImageUploader } from '../ui/ImageUploader';

interface SettingsViewProps {
  settings: SalonSettings;
  onSaveSettings: (updated: SalonSettings) => void;
  onPasswordChanged: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onSaveSettings,
  onPasswordChanged,
}) => {
  const [form, setForm] = useState<SalonSettings>(settings);
  const [settingsError, setSettingsError] = useState('');

  // Change password UI state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    if (!form.adminName.trim() || !form.adminEmail.includes('@')) {
      setSettingsError('Valid admin profile name and email are required.');
      return;
    }
    if (!form.parlourName.trim()) {
      setSettingsError('Parlour name is required.');
      return;
    }
    if (form.maxCapacityPerSlot < 1 || form.maxCapacityPerSlot > 12) {
      setSettingsError('Maximum slot capacity must be between 1 and 12 customers.');
      return;
    }
    if (form.advancePaymentPercentage < 0 || form.advancePaymentPercentage > 100) {
      setSettingsError('Advance payment percentage must be between 0% and 100%.');
      return;
    }
    onSaveSettings(form);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (!currentPw.trim()) {
      setPwError('Enter your current password.');
      return;
    }
    if (newPw.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (newPw !== confirmPw) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    onPasswordChanged();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Studio &amp; Account Settings
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Manage admin profile, security, working hours, advance payment policy, and slot capacity.
          </p>
        </div>

        <button
          type="submit"
          form="studio-settings-form"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] whitespace-nowrap shrink-0"
        >
          <Check className="w-4 h-4" />
          <span>Save All Settings</span>
        </button>
      </div>

      {settingsError && (
        <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-4 py-2.5">
          {settingsError}
        </p>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          id="studio-settings-form"
          onSubmit={handleSaveSettings}
          className="xl:col-span-8 space-y-6"
        >
          {/* Admin Profile */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              Admin Profile
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
              <div className="sm:col-span-1">
                <ImageUploader
                  label="Profile Photo"
                  value={form.adminAvatar}
                  onChange={(url) => setForm({ ...form, adminAvatar: url })}
                  aspectClass="aspect-square"
                  allowPresets={false}
                />
              </div>
              <div className="sm:col-span-2 space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5A473E]">Full Name *</label>
                  <input
                    type="text"
                    value={form.adminName}
                    onChange={(e) => setForm({ ...form, adminName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5A473E]">Admin Email *</label>
                  <input
                    type="email"
                    value={form.adminEmail}
                    onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-[#5A473E]">Role Title</label>
                  <input
                    type="text"
                    value={form.adminRole}
                    onChange={(e) => setForm({ ...form, adminRole: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Parlour Details */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              Parlour Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">Parlour Name *</label>
                <input
                  type="text"
                  value={form.parlourName}
                  onChange={(e) => setForm({ ...form, parlourName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">Tagline</label>
                <input
                  type="text"
                  value={form.parlourTagline}
                  onChange={(e) => setForm({ ...form, parlourTagline: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  GST / Registration Number
                </label>
                <input
                  type="text"
                  value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">Currency Symbol</label>
                <select
                  value={form.currencySymbol}
                  onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                >
                  <option value="₹">INR (₹)</option>
                  <option value="$">USD ($)</option>
                  <option value="£">GBP (£)</option>
                  <option value="€">EUR (€)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Booking Rules, Advance Payment & Capacity */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              Booking Rules &amp; Advance Payment
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Max Slot Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={form.maxCapacityPerSlot}
                  onChange={(e) =>
                    setForm({ ...form, maxCapacityPerSlot: Number(e.target.value) || 3 })
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
                <p className="text-[11px] text-[#78655B]">Default: 3 customers</p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Advance Deposit (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.advancePaymentPercentage}
                  onChange={(e) =>
                    setForm({ ...form, advancePaymentPercentage: Number(e.target.value) || 0 })
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
                <p className="text-[11px] text-[#78655B]">Required via Razorpay</p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Cancellation Window (hrs)
                </label>
                <input
                  type="number"
                  min="1"
                  max="72"
                  value={form.cancellationNoticeHours}
                  onChange={(e) =>
                    setForm({ ...form, cancellationNoticeHours: Number(e.target.value) || 24 })
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#5A473E]">
                  Advance Booking (days)
                </label>
                <input
                  type="number"
                  min="7"
                  max="180"
                  value={form.advanceBookingDays}
                  onChange={(e) =>
                    setForm({ ...form, advanceBookingDays: Number(e.target.value) || 45 })
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm text-[#2B1D17] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={form.autoConfirmPaidBookings}
                onChange={(e) =>
                  setForm({ ...form, autoConfirmPaidBookings: e.target.checked })
                }
                className="rounded border-[#C9B9AA] text-[#3D2720]"
              />
              <span>Automatically confirm appointments once advance payment succeeds</span>
            </label>
          </section>

          {/* Working Hours Configuration */}
          <section className="bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] pb-2 border-b border-[#EFE7DF]">
              Weekly Working Hours
            </h3>
            <div className="divide-y divide-[#EFE7DF]">
              {form.workingDays.map((dayCfg, idx) => (
                <div
                  key={dayCfg.day}
                  className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <label className="inline-flex items-center gap-2.5 w-32 text-sm font-medium text-[#2B1D17] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dayCfg.isOpen}
                      onChange={(e) => {
                        const next = [...form.workingDays];
                        next[idx] = { ...next[idx], isOpen: e.target.checked };
                        setForm({ ...form, workingDays: next });
                      }}
                      className="rounded border-[#C9B9AA] text-[#3D2720]"
                    />
                    <span>{dayCfg.day}</span>
                  </label>

                  {dayCfg.isOpen ? (
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <input
                        type="time"
                        value={dayCfg.openTime}
                        onChange={(e) => {
                          const next = [...form.workingDays];
                          next[idx] = { ...next[idx], openTime: e.target.value };
                          setForm({ ...form, workingDays: next });
                        }}
                        className="px-2.5 py-1.5 bg-[#FAF7F4] border border-[#DED3C8] rounded-md"
                      />
                      <span className="text-[#78655B]">to</span>
                      <input
                        type="time"
                        value={dayCfg.closeTime}
                        onChange={(e) => {
                          const next = [...form.workingDays];
                          next[idx] = { ...next[idx], closeTime: e.target.value };
                          setForm({ ...form, workingDays: next });
                        }}
                        className="px-2.5 py-1.5 bg-[#FAF7F4] border border-[#DED3C8] rounded-md"
                      />
                    </div>
                  ) : (
                    <span className="text-xs text-[#9E3B42] font-medium">Weekly Off / Closed</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        </form>

        {/* Change Password Panel */}
        <aside className="xl:col-span-4 bg-white border border-[#E5DCD2] rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-[#EFE7DF]">
            <Lock className="w-4 h-4 text-[#9B6364]" />
            <h3 className="text-xl font-semibold font-editorial text-[#2B1D17]">
              Change Password
            </h3>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            {pwError && (
              <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
                {pwError}
              </p>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  className="w-full px-3.5 py-2 pr-9 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  aria-label={showPw ? 'Hide passwords' : 'Show passwords'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78655B]"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">New Password</label>
              <input
                type={showPw ? 'text' : 'password'}
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Confirm New Password
              </label>
              <input
                type={showPw ? 'text' : 'password'}
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors"
            >
              Update Admin Password
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
};
