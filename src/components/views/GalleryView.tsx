import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Image as ImageIcon, Maximize2, Pencil, Plus, Trash2 } from 'lucide-react';
import { GalleryCategory, GalleryImage } from '../../types/salon';
import { GENERATED_IMAGES } from '../../data/mockData';
import { formatDisplayDate } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { StatusBadge } from '../ui/StatusBadge';
import { SafeImage } from '../ui/SafeImage';
import { ImageUploader } from '../ui/ImageUploader';
import { EmptyState } from '../ui/EmptyState';

interface GalleryViewProps {
  gallery: GalleryImage[];
  openCreateSignal?: number;
  onSaveImage: (item: GalleryImage, isNew: boolean) => void;
  onDeleteImage: (id: string) => void;
  onToggleVisibility: (id: string) => void;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Hair',
  'Skin',
  'Bridal',
  'Body Care',
  'Salon Interior',
];

export const GalleryView: React.FC<GalleryViewProps> = ({
  gallery,
  openCreateSignal = 0,
  onSaveImage,
  onDeleteImage,
  onToggleVisibility,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | GalleryCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryImage | null>(null);
  const [previewItem, setPreviewItem] = useState<GalleryImage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryImage | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Hair');
  const [imageUrl, setImageUrl] = useState(GENERATED_IMAGES.hair);
  const [visible, setVisible] = useState(true);
  const [formError, setFormError] = useState('');

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setCategory('Hair');
    setImageUrl(GENERATED_IMAGES.hair);
    setVisible(true);
    setFormError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (openCreateSignal > 0) {
      openCreate();
    }
  }, [openCreateSignal]);

  const openEdit = (item: GalleryImage) => {
    setEditing(item);
    setTitle(item.title);
    setDescription(item.description);
    setCategory(item.category);
    setImageUrl(item.imageUrl);
    setVisible(item.visible);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim()) {
      setFormError('Image title is required.');
      return;
    }
    if (!imageUrl) {
      setFormError('Please upload or select an image.');
      return;
    }

    const payload: GalleryImage = {
      id: editing ? editing.id : `gal-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || 'Studio portfolio showcase.',
      category,
      imageUrl,
      visible,
      uploadedAt: editing ? editing.uploadedAt : new Date().toISOString().split('T')[0],
    };

    onSaveImage(payload, !editing);
    setModalOpen(false);
  };

  const filtered = gallery.filter(
    (item) => categoryFilter === 'all' || item.category === categoryFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Website Gallery Management
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Upload portfolio photography, organize by specialty, and curate visible site imagery.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Upload Image</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F4EFE9] rounded-lg border border-[#E5DCD2] w-fit">
        {(['all', ...GALLERY_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-white text-[#2B1D17] shadow-xs'
                : 'text-[#6B5B53] hover:text-[#2B1D17]'
            }`}
          >
            {cat === 'all' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No gallery images in this category"
          description="Upload studio photography or bridal portfolio looks to populate the customer website."
          actionLabel="Upload Image"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E5DCD2] rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] bg-[#F4EFE9] group">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  aria-label={`Preview ${item.title}`}
                  className="absolute top-3 right-3 p-2 rounded-lg bg-[#2B1D17]/75 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold font-editorial text-[#2B1D17] leading-snug">
                      {item.title}
                    </h3>
                    <StatusBadge status={item.visible ? 'Visible' : 'Hidden'} />
                  </div>
                  <p className="text-xs text-[#6B5B53] line-clamp-2">{item.description}</p>
                  <p className="text-[11px] text-[#8B766B]">
                    {item.category} · Uploaded {formatDisplayDate(item.uploadedAt)}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EFE7DF] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleVisibility(item.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#5A473E] bg-[#FAF7F4] border border-[#E5DCD2] rounded-lg hover:bg-[#F5EFE9]"
                  >
                    {item.visible ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2B1D17] bg-[#FAF7F4] border border-[#DED3C8] rounded-lg hover:bg-[#F5EFE9]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.title}`}
                      className="p-1.5 text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg hover:bg-[#F7E0E2]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Upload / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Gallery Image' : 'Upload Gallery Image'}
        maxWidthClass="max-w-lg"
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
              form="gallery-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17]"
            >
              {editing ? 'Save Changes' : 'Add to Gallery'}
            </button>
          </>
        }
      >
        <form id="gallery-form" onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {formError}
            </p>
          )}
          <ImageUploader
            label="Portfolio Image *"
            value={imageUrl}
            onChange={setImageUrl}
            aspectClass="aspect-[4/3]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Image Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Dewy Rose Bridal Finish"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#5A473E]">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#5A473E]">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Caption displayed beneath the photo..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-[#2B1D17] cursor-pointer">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="rounded border-[#C9B9AA] text-[#3D2720]"
            />
            <span>Visible on public gallery page</span>
          </label>
        </form>
      </Modal>

      {/* Lightbox Preview Modal */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.title || ''}
        subtitle={previewItem ? `${previewItem.category} · ${formatDisplayDate(previewItem.uploadedAt)}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {previewItem && (
          <div className="space-y-3">
            <div className="rounded-xl overflow-hidden border border-[#E5DCD2] aspect-[4/3]">
              <SafeImage
                src={previewItem.imageUrl}
                alt={previewItem.title}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm text-[#5A473E]">{previewItem.description}</p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) onDeleteImage(deleteTarget.id);
        }}
        title="Delete Gallery Image"
        description={`Remove "${deleteTarget?.title}" from the website gallery?`}
      />
    </div>
  );
};