import React, { useEffect, useState } from 'react';
import { Eye, Pencil, Percent, Plus, Power, Trash2 } from 'lucide-react';
import { DiscountType, Offer, OfferStatus, Service } from '../../types/salon';
import { GENERATED_IMAGES } from '../../data/mockData';
import { formatCurrency, formatDisplayDate } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { StatusBadge } from '../ui/StatusBadge';
import { SafeImage } from '../ui/SafeImage';
import { ImageUploader } from '../ui/ImageUploader';
import { EmptyState } from '../ui/EmptyState';

interface OffersViewProps {
  offers: Offer[];
  services: Service[];
  currencySymbol: string;
  openCreateSignal?: number;
  onSaveOffer: (offer: Offer, isNew: boolean) => void;
  onDeleteOffer: (id: string) => void;
  onToggleOfferActive: (id: string) => void;
}

export const OffersView: React.FC<OffersViewProps> = ({
  offers,
  services,
  currencySymbol,
  openCreateSignal = 0,
  onSaveOffer,
  onDeleteOffer,
  onToggleOfferActive,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | OfferStatus>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [previewOffer, setPreviewOffer] = useState<Offer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Offer | null>(null);

  const todayIso = new Date().toISOString().split('T')[0];

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bannerImage, setBannerImage] = useState(GENERATED_IMAGES.bridal);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [discountType, setDiscountType] = useState<DiscountType>('percentage');
  const [discountValue, setDiscountValue] = useState('15');
  const [originalPrice, setOriginalPrice] = useState('3200');
  const [startDate, setStartDate] = useState(todayIso);
  const [expiryDate, setExpiryDate] = useState('2026-12-31');
  const [status, setStatus] = useState<OfferStatus>('Active');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  const computeDiscounted = (orig: number, type: DiscountType, val: number) => {
    if (Number.isNaN(orig) || orig <= 0 || Number.isNaN(val) || val <= 0) return orig;
    if (type === 'percentage') {
      return Math.max(0, Math.round(orig * (1 - Math.min(val, 95) / 100)));
    }
    return Math.max(0, orig - val);
  };

  const openCreateModal = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setBannerImage(GENERATED_IMAGES.bridal);
    const defaultSrv = services[0];
    setSelectedServiceIds(defaultSrv ? [defaultSrv.id] : []);
    setDiscountType('percentage');
    setDiscountValue('15');
    setOriginalPrice(defaultSrv ? String(defaultSrv.price) : '3200');
    setStartDate(todayIso);
    setExpiryDate('2026-12-31');
    setStatus('Active');
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateSignal > 0) {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateSignal]);

  const openEditModal = (offer: Offer) => {
    setEditing(offer);
    setTitle(offer.title || '');
    setDescription(offer.description || '');
    setBannerImage(offer.bannerImage || (offer as any).image || GENERATED_IMAGES.bridal);
    setSelectedServiceIds(
      Array.isArray(offer.applicableServiceIds) ? offer.applicableServiceIds : []
    );
    setDiscountType(offer.discountType || 'percentage');
    setDiscountValue(String(offer.discountValue || 15));
    setOriginalPrice(String(offer.originalPrice || 3200));
    setStartDate(offer.startDate || todayIso);
    setExpiryDate(offer.expiryDate || '2026-12-31');
    setStatus(offer.status || 'Active');
    setIsActive(offer.isActive !== undefined ? offer.isActive : true);
    setFormError('');
    setModalOpen(true);
  };

  const handleToggleService = (srvId: string) => {
    const next = selectedServiceIds.includes(srvId)
      ? selectedServiceIds.filter((id) => id !== srvId)
      : [...selectedServiceIds, srvId];
    setSelectedServiceIds(next);

    const sumPrice = services
      .filter((s) => next.includes(s.id))
      .reduce((sum, s) => sum + s.price, 0);
    if (sumPrice > 0) {
      setOriginalPrice(String(sumPrice));
    }
  };

  const parsedOriginal = Number(originalPrice) || 0;
  const parsedDiscountVal = Number(discountValue) || 0;
  const calculatedFinal = computeDiscounted(parsedOriginal, discountType, parsedDiscountVal);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Offer title is required.');
      return;
    }
    if (!description.trim()) {
      setFormError('Offer description is required.');
      return;
    }
    if (selectedServiceIds.length === 0) {
      setFormError('Select at least one applicable service.');
      return;
    }
    if (parsedOriginal <= 0 || parsedDiscountVal <= 0) {
      setFormError('Enter valid positive pricing and discount values.');
      return;
    }
    if (discountType === 'percentage' && parsedDiscountVal >= 100) {
      setFormError('Discount percentage must be under 100%.');
      return;
    }
    if (discountType === 'fixed' && parsedDiscountVal >= parsedOriginal) {
      setFormError('Fixed discount must be lower than the original price.');
      return;
    }
    if (!startDate || !expiryDate || expiryDate < startDate) {
      setFormError('Expiry date must be on or after the start date.');
      return;
    }

    const payload: Offer = {
      id: editing ? editing.id : `off-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      bannerImage,
      applicableServiceIds: selectedServiceIds,
      discountType,
      discountValue: parsedDiscountVal,
      originalPrice: parsedOriginal,
      discountedPrice: calculatedFinal,
      startDate,
      expiryDate,
      status,
      isActive,
    };

    onSaveOffer(payload, !editing);
    setModalOpen(false);
  };

  const filtered = offers.filter((o) => statusFilter === 'all' || o.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Offers & Discount Management
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Create seasonal privileges and promotional banners published directly to the customer homepage.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Offer</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2] w-fit">
        {(['all', 'Active', 'Scheduled', 'Expired'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              statusFilter === tab
                ? 'bg-white text-[#2B1D17] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2B1D17]'
            }`}
          >
            {tab === 'all' ? 'All Offers' : tab}
          </button>
        ))}
      </div>

      {/* Offers Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Percent}
          title="No offers match this filter"
          description="Create a promotional campaign or switch the offer status filter."
          actionLabel="Create Offer"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((offer) => {
            const serviceIds = Array.isArray(offer.applicableServiceIds)
              ? offer.applicableServiceIds
              : [];
            const applicableNames = services
              .filter((s) => serviceIds.includes(s.id))
              .map((s) => s.name);

            return (
              <article
                key={offer.id}
                className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden flex flex-col sm:flex-row"
              >
                <div className="sm:w-48 h-44 sm:h-auto shrink-0 bg-[#F4EFE9]">
                  <SafeImage
                    src={offer.bannerImage || (offer as any).image || GENERATED_IMAGES.bridal}
                    alt={offer.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xl font-semibold font-editorial text-[#2B1D17] leading-snug">
                        {offer.title}
                      </h3>
                      <StatusBadge status={offer.status || 'Active'} />
                    </div>

                    <p className="text-xs text-[#6B5B53] leading-relaxed line-clamp-2">
                      {offer.description}
                    </p>

                    <div className="flex flex-wrap items-baseline gap-2 pt-1 font-mono tabular-nums">
                      <span className="text-lg font-semibold text-[#2B1D17]">
                        {formatCurrency(offer.discountedPrice, currencySymbol)}
                      </span>
                      <span className="text-xs text-[#8B766B] line-through">
                        {formatCurrency(offer.originalPrice, currencySymbol)}
                      </span>
                      <span className="text-xs font-medium text-[#9B6364]">
                        ·{' '}
                        {offer.discountType === 'percentage'
                          ? `${offer.discountValue}% off`
                          : `${formatCurrency(offer.discountValue, currencySymbol)} off`}
                      </span>
                    </div>

                    <div className="text-[11px] text-[#78655B] flex flex-wrap items-center gap-1.5">
                      <span>{formatDisplayDate(offer.startDate)}</span>
                      <span aria-hidden="true">–</span>
                      <span>{formatDisplayDate(offer.expiryDate)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate max-w-[220px]">
                        {applicableNames.join(', ') ||
                          (offer as any).includedServiceName ||
                          'Selected rituals'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#EFE7DF] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleOfferActive(offer.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        offer.isActive
                          ? 'bg-[#EFF7F2] text-[#216142] border-[#CBE3D4]'
                          : 'bg-[#F4EFE9] text-[#6B5B53] border-[#DED3C8]'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{offer.isActive ? 'Live on Site' : 'Paused'}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewOffer(offer)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A473E] bg-[#FAF7F4] border border-[#E5DCD2] rounded-lg hover:bg-[#F5EFE9]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(offer)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(offer)}
                        aria-label={`Delete ${offer.title}`}
                        className="p-1.5 text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg hover:bg-[#F7E0E2]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Offer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Offer · ${editing.title}` : 'Create Promotional Offer'}
        subtitle="Configure discount pricing, applicable treatments, and schedule window."
        maxWidthClass="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-[#5A473E] bg-white border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="offer-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
            >
              {editing ? 'Save Offer' : 'Publish Offer'}
            </button>
          </>
        }
      >
        <form id="offer-form" onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Offer Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Autumn Bridal Radiance Week"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Offer Description *</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Highlight what makes this seasonal privilege special..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">
              Applicable Services *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-3 rounded-lg border border-[#DED3C8] bg-[#FAF7F4]">
              {services.map((srv) => (
                <label
                  key={srv.id}
                  className="flex items-center gap-2 text-xs text-[#2B1D17] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedServiceIds.includes(srv.id)}
                    onChange={() => handleToggleService(srv.id)}
                    className="rounded border-[#C9B9AA] text-[#3D2720]"
                  />
                  <span className="truncate">{srv.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                className="w-full px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed ({currencySymbol})</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Discount Value
              </label>
              <input
                type="number"
                min="1"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Original ({currencySymbol})
              </label>
              <input
                type="number"
                min="1"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Final Price ({currencySymbol})
              </label>
              <div className="px-3 py-2 text-sm font-mono tabular-nums font-semibold text-[#216142] bg-[#EFF7F2] border border-[#CBE3D4] rounded-lg">
                {formatCurrency(calculatedFinal, currencySymbol)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Expiry Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Schedule Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as OfferStatus)}
                className="w-full px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              >
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          <ImageUploader
            label="Offer Banner Image"
            value={bannerImage}
            onChange={setBannerImage}
            aspectClass="aspect-[16/9]"
          />

          <label className="inline-flex items-center gap-2 text-sm text-[#2B1D17] cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-[#C9B9AA] text-[#3D2720]"
            />
            <span>Activate offer immediately on customer homepage</span>
          </label>
        </form>
      </Modal>

      {/* Customer Homepage Offer Preview Modal */}
      <Modal
        open={Boolean(previewOffer)}
        onClose={() => setPreviewOffer(null)}
        title="Customer Homepage Banner Preview"
        subtitle="Simulates how this promotional card renders on the public website."
        maxWidthClass="max-w-2xl"
        footer={
          <button
            type="button"
            onClick={() => setPreviewOffer(null)}
            className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
          >
            Close Preview
          </button>
        }
      >
        {previewOffer && (
          <div className="rounded-xl overflow-hidden border border-[#E5DCD2] bg-[#FAF7F4]">
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="md:col-span-5 h-52 md:h-auto">
                <SafeImage
                  src={
                    previewOffer.bannerImage ||
                    (previewOffer as any).image ||
                    GENERATED_IMAGES.bridal
                  }
                  alt={previewOffer.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="md:col-span-7 p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#9B6364]">
                    Seasonal Privilege · Valid until {formatDisplayDate(previewOffer.expiryDate)}
                  </p>
                  <h4 className="text-2xl font-semibold font-editorial text-[#2B1D17]">
                    {previewOffer.title}
                  </h4>
                  <p className="text-sm text-[#5A473E] leading-relaxed">
                    {previewOffer.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E5DCD2]">
                  <div className="font-mono tabular-nums">
                    <span className="text-xl font-semibold text-[#2B1D17]">
                      {formatCurrency(previewOffer.discountedPrice, currencySymbol)}
                    </span>
                    <span className="text-xs text-[#8B766B] line-through ml-2">
                      {formatCurrency(previewOffer.originalPrice, currencySymbol)}
                    </span>
                  </div>
                  <span className="px-4 py-2 text-xs font-medium text-white bg-[#3D2720] rounded-lg">
                    Book Offer
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteOffer(deleteTarget.id);
        }}
        title="Delete Offer"
        description={`Delete "${deleteTarget?.title}"? It will no longer appear on the customer website.`}
      />
    </div>
  );
};