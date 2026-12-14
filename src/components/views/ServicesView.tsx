import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Scissors, Search, Trash2 } from 'lucide-react';
import { Category, Service, ServiceFAQ } from '../../types/salon';
import { GENERATED_IMAGES } from '../../data/mockData';
import { formatCurrency } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { StatusBadge } from '../ui/StatusBadge';
import { SafeImage } from '../ui/SafeImage';
import { ImageUploader } from '../ui/ImageUploader';
import { EmptyState } from '../ui/EmptyState';

interface ServicesViewProps {
  services: Service[];
  categories: Category[];
  currencySymbol: string;
  openCreateSignal?: number;
  onSaveService: (service: Service, isNew: boolean) => void;
  onDeleteService: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

const API_CATEGORIES_URL = 'https://parlour-backend-a2c7.onrender.com/api/content/categories';

// Compresses base64 data URLs so large uploaded photos save reliably to MongoDB
function compressDataUrl(dataUrl: string, maxWidth = 1000, quality = 0.8): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl || !dataUrl.startsWith('data:image')) {
      resolve(dataUrl);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  services,
  categories,
  currencySymbol,
  openCreateSignal = 0,
  onSaveService,
  onDeleteService,
  onToggleVisibility,
}) => {
  const [dbCategories, setDbCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [image, setImage] = useState(GENERATED_IMAGES.hair);
  const [benefitsText, setBenefitsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [suitableFor, setSuitableFor] = useState('');
  const [faqs, setFaqs] = useState<ServiceFAQ[]>([{ question: '', answer: '' }]);
  const [beforeImage, setBeforeImage] = useState(GENERATED_IMAGES.skin);
  const [afterImage, setAfterImage] = useState(GENERATED_IMAGES.bridal);
  const [visible, setVisible] = useState(true);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchLiveCategories = async () => {
    try {
      const res = await fetch(API_CATEGORIES_URL);
      if (!res.ok) return;
      const docs = await res.json();
      if (!Array.isArray(docs)) return;

      const mapped: Category[] = docs.map((doc: any, idx: number) => ({
        id: String(doc._id || doc.id),
        name: doc.name || 'Category',
        description: doc.description || '',
        sortOrder: doc.sortOrder ?? idx + 1,
        visible: doc.visible !== false,
      }));
      setDbCategories(mapped);
    } catch (err) {
      console.warn('Could not load live categories in ServicesView:', err);
    }
  };

  useEffect(() => {
    fetchLiveCategories();
  }, []);

  // Merge live MongoDB categories with prop categories so newly added categories always appear
  const availableCategories = useMemo<Category[]>(() => {
    const byName = new Map<string, Category>();

    dbCategories.forEach((cat) => {
      const key = cat.name.trim().toLowerCase();
      if (key) byName.set(key, cat);
    });

    categories.forEach((cat) => {
      const key = cat.name.trim().toLowerCase();
      if (key && !byName.has(key)) {
        byName.set(key, cat);
      }
    });

    return Array.from(byName.values());
  }, [dbCategories, categories]);

  const openCreateModal = () => {
    fetchLiveCategories();
    setEditing(null);
    setName('');
    setCategoryId(availableCategories[0]?.id || '');
    setDescription('');
    setPrice('');
    setDiscountedPrice('');
    setDurationMinutes('60');
    setImage(GENERATED_IMAGES.hair);
    setBenefitsText('');
    setStepsText('');
    setSuitableFor('');
    setFaqs([{ question: '', answer: '' }]);
    setBeforeImage(GENERATED_IMAGES.skin);
    setAfterImage(GENERATED_IMAGES.hero);
    setVisible(true);
    setFormError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateSignal > 0) {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openCreateSignal]);

  const openEditModal = (srv: Service) => {
    fetchLiveCategories();
    setEditing(srv);
    setName(srv.name || '');

    const matchedCat =
      availableCategories.find((c) => c.id === srv.categoryId) ||
      availableCategories.find(
        (c) =>
          c.name.toLowerCase() ===
          (srv.categoryName || (srv as any).category || '').toLowerCase()
      );
    setCategoryId(matchedCat?.id || srv.categoryId || availableCategories[0]?.id || '');

    setDescription(srv.description || '');
    setPrice(srv.price !== undefined && srv.price !== null ? String(srv.price) : '');
    setDiscountedPrice(
      srv.discountedPrice !== null && srv.discountedPrice !== undefined
        ? String(srv.discountedPrice)
        : ''
    );

    const parsedDur =
      srv.durationMinutes ||
      parseInt(String((srv as any).duration || '60').replace(/\D/g, ''), 10) ||
      60;
    setDurationMinutes(String(parsedDur));

    setImage(srv.image || (srv as any).imageUrl || GENERATED_IMAGES.hair);
    setBenefitsText(Array.isArray(srv.benefits) ? srv.benefits.join('\n') : '');
    setStepsText(Array.isArray(srv.steps) ? srv.steps.join('\n') : '');
    setSuitableFor(srv.suitableFor || '');
    setFaqs(
      Array.isArray(srv.faqs) && srv.faqs.length > 0
        ? srv.faqs
        : [{ question: '', answer: '' }]
    );
    setBeforeImage(srv.beforeImage || GENERATED_IMAGES.skin);
    setAfterImage(srv.afterImage || GENERATED_IMAGES.bridal);
    setVisible(srv.visible !== undefined ? srv.visible : true);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedPrice = Number(price);
    const parsedDiscount = discountedPrice.trim() ? Number(discountedPrice) : null;
    const parsedDuration = Number(durationMinutes);

    if (!name.trim()) {
      setFormError('Service name is required.');
      return;
    }
    if (!categoryId) {
      setFormError('Please select a category.');
      return;
    }
    if (!description.trim()) {
      setFormError('Service description is required.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('Enter a valid price greater than 0.');
      return;
    }
    if (parsedDiscount !== null && (Number.isNaN(parsedDiscount) || parsedDiscount >= parsedPrice)) {
      setFormError('Discounted price must be lower than the regular price.');
      return;
    }
    if (Number.isNaN(parsedDuration) || parsedDuration < 15) {
      setFormError('Duration must be at least 15 minutes.');
      return;
    }

    setIsSubmitting(true);
    try {
      const compressedMainImage = await compressDataUrl(image, 1000, 0.8);
      const cat = availableCategories.find((c) => c.id === categoryId);
      const cleanedFaqs = faqs.filter((f) => f.question.trim() && f.answer.trim());

      const payload: Service = {
        id: editing ? editing.id : `srv-${Date.now()}`,
        name: name.trim(),
        categoryId,
        categoryName: cat?.name || 'Special Treatments',
        description: description.trim(),
        price: parsedPrice,
        discountedPrice: parsedDiscount,
        durationMinutes: parsedDuration,
        image: compressedMainImage,
        benefits: benefitsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        steps: stepsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        suitableFor: suitableFor.trim() || 'All clients',
        faqs: cleanedFaqs,
        beforeImage,
        afterImage,
        visible,
        bookingsCount: editing ? editing.bookingsCount || 0 : 0,
      };

      await onSaveService(payload, !editing);
      setModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = services.filter((srv) => {
    const matchesSearch =
      (srv.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (srv.description || '').toLowerCase().includes(search.toLowerCase());
    const selectedFilterCat = availableCategories.find((c) => c.id === categoryFilter);
    const matchesCat =
      categoryFilter === 'all' ||
      srv.categoryId === categoryFilter ||
      (selectedFilterCat &&
        selectedFilterCat.name.toLowerCase() ===
          (srv.categoryName || (srv as any).category || '').toLowerCase());
    const matchesVis =
      visibilityFilter === 'all' ||
      (visibilityFilter === 'visible' ? srv.visible : !srv.visible);
    return matchesSearch && matchesCat && matchesVis;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Service Management
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Control catalog treatments, pricing, step-by-step procedures, and visibility on the website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E5DCD2] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8B766B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services by name or keyword..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:border-[#9B6364] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] focus:outline-none focus:border-[#9B6364]"
          >
            <option value="all">All Categories</option>
            {availableCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2]">
            {(['all', 'visible', 'hidden'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setVisibilityFilter(status)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                  visibilityFilter === status
                    ? 'bg-white text-[#2B1D17] shadow-xs'
                    : 'text-[#6B5B53] hover:text-[#2B1D17]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Scissors}
          title="No matching services"
          description="Try clearing your search filter or add a new beauty treatment to the studio catalog."
          actionLabel="Add New Service"
          onAction={openCreateModal}
        />
      ) : (
        <div className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE7DF] bg-[#FAF7F4] text-[11px] font-medium text-[#78655B]">
                  <th className="py-3 px-5">Service</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Visibility</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DF] text-sm">
                {filtered.map((srv) => {
                  const displayDuration =
                    srv.durationMinutes ||
                    parseInt(String((srv as any).duration || '60').replace(/\D/g, ''), 10) ||
                    60;
                  return (
                    <tr key={srv.id} className="hover:bg-[#FAF7F4]/70 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-10 rounded-lg overflow-hidden border border-[#E5DCD2] shrink-0">
                            <SafeImage
                              src={srv.image}
                              alt={srv.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="font-medium text-[#2B1D17] truncate">{srv.name}</p>
                            <p className="text-xs text-[#78655B] truncate">
                              {srv.suitableFor || srv.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#5A473E] whitespace-nowrap">
                        {srv.categoryName}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        {srv.discountedPrice ? (
                          <div className="flex items-baseline gap-2">
                            <span className="font-semibold text-[#2B1D17]">
                              {formatCurrency(srv.discountedPrice, currencySymbol)}
                            </span>
                            <span className="text-xs text-[#8B766B] line-through">
                              {formatCurrency(srv.price, currencySymbol)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-semibold text-[#2B1D17]">
                            {formatCurrency(srv.price, currencySymbol)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#5A473E] whitespace-nowrap">
                        {displayDuration} min
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={srv.visible ? 'Visible' : 'Hidden'} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleVisibility(srv.id)}
                            title={srv.visible ? 'Hide from website' : 'Show on website'}
                            className="p-1.5 rounded-lg text-[#5A473E] border border-[#E5DCD2] bg-white hover:bg-[#F5EFE9]"
                          >
                            {srv.visible ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(srv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(srv)}
                            aria-label={`Delete ${srv.name}`}
                            className="p-1.5 rounded-lg text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] hover:bg-[#F7E0E2]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Full Service Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Service · ${editing.name}` : 'Add New Service'}
        subtitle="Configure pricing, treatment steps, FAQs, and before/after visuals for the website."
        maxWidthClass="max-w-3xl"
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
              form="service-form"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-60"
            >
              {isSubmitting ? 'Saving...' : editing ? 'Save Service' : 'Publish Service'}
            </button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Service Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Rose Quartz Glow Facial"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              >
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Regular Price ({currencySymbol}) *
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="4500"
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Discounted Price ({currencySymbol})
              </label>
              <input
                type="number"
                min="1"
                value={discountedPrice}
                onChange={(e) => setDiscountedPrice(e.target.value)}
                placeholder="Optional"
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Duration (minutes) *</label>
              <input
                type="number"
                min="15"
                step="15"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the treatment ritual, botanical ingredients, and guest experience..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Suitable For</label>
            <input
              type="text"
              value={suitableFor}
              onChange={(e) => setSuitableFor(e.target.value)}
              placeholder="e.g., Sensitive, dehydrated, or pre-bridal skin"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Benefits (one per line)
              </label>
              <textarea
                rows={4}
                value={benefitsText}
                onChange={(e) => setBenefitsText(e.target.value)}
                placeholder={'Deep hydration\nReduces puffiness\nZero downtime'}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">
                Procedure / Steps (one per line)
              </label>
              <textarea
                rows={4}
                value={stepsText}
                onChange={(e) => setStepsText(e.target.value)}
                placeholder={'Botanical cleanse\nEnzyme steam\nRose quartz sculpting'}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg focus:outline-none focus:border-[#9B6364] focus:bg-white"
              />
            </div>
          </div>

          {/* Service Image + Before/After Images */}
          <ImageUploader
            label="Primary Service Image"
            value={image}
            onChange={setImage}
            aspectClass="aspect-[16/9]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageUploader
              label="Before Treatment Image"
              value={beforeImage}
              onChange={setBeforeImage}
              aspectClass="aspect-[4/3]"
              allowPresets={false}
            />
            <ImageUploader
              label="After Treatment Image"
              value={afterImage}
              onChange={setAfterImage}
              aspectClass="aspect-[4/3]"
              allowPresets={false}
            />
          </div>

          {/* Frequently Asked Questions */}
          <div className="space-y-2.5 pt-2 border-t border-[#EFE7DF]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-[#5A473E]">
                Frequently Asked Questions
              </label>
              <button
                type="button"
                onClick={() => setFaqs((prev) => [...prev, { question: '', answer: '' }])}
                className="text-xs font-medium text-[#9B6364] hover:text-[#2B1D17]"
              >
                + Add FAQ
              </button>
            </div>
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-[#E5DCD2] bg-[#FAF7F4] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...faqs];
                        next[idx] = { ...next[idx], question: e.target.value };
                        setFaqs(next);
                      }}
                      placeholder="Question"
                      className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#DED3C8] rounded-md"
                    />
                    {faqs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-xs text-[#9E3B42] px-2 py-1"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...faqs];
                      next[idx] = { ...next[idx], answer: e.target.value };
                      setFaqs(next);
                    }}
                    placeholder="Answer"
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#DED3C8] rounded-md"
                  />
                </div>
              ))}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#2B1D17] cursor-pointer">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="rounded border-[#C9B9AA] text-[#3D2720]"
            />
            <span>Publish and make service visible on the customer website</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteService(deleteTarget.id);
        }}
        title="Delete Service"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from the catalog?`}
      />
    </div>
  );
};