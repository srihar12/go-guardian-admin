import React, { useEffect, useState } from 'react';
import { FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react';
import { Category, Service } from '../../types/salon';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { StatusBadge } from '../ui/StatusBadge';
import { EmptyState } from '../ui/EmptyState';

interface CategoriesViewProps {
  categories: Category[];
  services: Service[];
  onSaveCategory: (category: Category, isNew: boolean) => void;
  onDeleteCategory: (id: string) => void;
}

const API_BASE = 'https://parlour-backend-a2c7.onrender.com/api/content/categories';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  services,
  onSaveCategory,
  onDeleteCategory,
}) => {
  const [liveCategories, setLiveCategories] = useState<Category[]>(categories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [visible, setVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  useEffect(() => {
    setLiveCategories(categories);
  }, [categories]);

  // Load persisted categories from MongoDB and merge with starter categories
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const res = await fetch(API_BASE);
        if (!res.ok) return;
        const docs = await res.json();
        if (!Array.isArray(docs) || !isMounted) return;

        const mappedDb: Category[] = docs.map((doc: any, idx: number) => ({
          id: String(doc._id || doc.id),
          name: doc.name || 'Category',
          description: doc.description || '',
          sortOrder: doc.sortOrder ?? idx + 1,
          visible: doc.visible !== false,
        }));

        const dbNames = new Set(mappedDb.map((c) => c.name.trim().toLowerCase()));
        const remainingDefaults = categories.filter(
          (c) => !dbNames.has(c.name.trim().toLowerCase())
        );

        setLiveCategories([...mappedDb, ...remainingDefaults]);
      } catch (err) {
        console.warn('Could not fetch categories from backend:', err);
      }
    }
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setVisible(true);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setVisible(cat.visible);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    if (!description.trim()) {
      setError('Short category description is required for the website menu.');
      return;
    }

    setSaving(true);
    setError('');

    const isNew = !editing;
    const basePayload = {
      name: name.trim(),
      slug: slugify(name.trim()),
      description: description.trim(),
      sortOrder: editing ? editing.sortOrder : liveCategories.length + 1,
      visible,
    };

    try {
      const url = isNew ? API_BASE : `${API_BASE}/${editing!.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(basePayload),
      });

      const raw = await res.text();
      const savedDoc = raw ? JSON.parse(raw) : {};
      if (!res.ok) {
        throw new Error(savedDoc?.message || 'Failed to save category to database.');
      }

      const finalCategory: Category = {
        id: String(savedDoc._id || (editing ? editing.id : `cat-${Date.now()}`)),
        name: savedDoc.name || basePayload.name,
        description: savedDoc.description || basePayload.description,
        sortOrder: savedDoc.sortOrder ?? basePayload.sortOrder,
        visible: savedDoc.visible !== false,
      };

      setLiveCategories((prev) => {
        if (isNew) return [...prev, finalCategory];
        return prev.map((c) => (c.id === editing!.id ? finalCategory : c));
      });

      onSaveCategory(finalCategory, isNew);
      setModalOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Database error while saving category.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    try {
      await fetch(`${API_BASE}/${targetId}`, { method: 'DELETE' });
    } catch (err) {
      console.warn('Delete request warning:', err);
    }
    setLiveCategories((prev) => prev.filter((c) => c.id !== targetId));
    onDeleteCategory(targetId);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold font-editorial text-[#2B1D17]">
            Service Categories
          </h1>
          <p className="text-sm text-[#6B5B53] mt-1">
            Organize treatment menus displayed on the customer website.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {liveCategories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories yet"
          description="Create your first beauty service category such as Hair Care or Skin Care."
          actionLabel="Add Category"
          onAction={openCreate}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {liveCategories.map((cat) => {
            const linkedCount = services.filter(
              (s) =>
                s.categoryId === cat.id ||
                (s as any).category?.toLowerCase() === cat.name.toLowerCase()
            ).length;
            return (
              <div
                key={cat.id}
                className="bg-white border border-[#E5DCD2] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-semibold font-editorial text-[#2B1D17]">
                      {cat.name}
                    </h3>
                    <StatusBadge status={cat.visible ? 'Visible' : 'Hidden'} />
                  </div>
                  <p className="text-xs text-[#6B5B53] leading-relaxed">{cat.description}</p>
                </div>

                <div className="pt-3 border-t border-[#EFE7DF] flex items-center justify-between">
                  <span className="text-xs text-[#78655B] font-mono tabular-nums">
                    {linkedCount} {linkedCount === 1 ? 'service' : 'services'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#5A473E] bg-[#FAF7F4] border border-[#E5DCD2] rounded-lg hover:bg-[#F5EFE9] hover:text-[#2B1D17]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="p-1.5 text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg hover:bg-[#F7E0E2]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Category Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add New Category'}
        subtitle="Changes immediately organize the customer service navigation."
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
              form="category-form"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-[#3D2720] rounded-lg hover:bg-[#2B1D17] disabled:opacity-60"
            >
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-xs text-[#9E3B42] bg-[#FCF0F1] border border-[#EBCBD0] rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <div className="space-y-1.5">
            <label htmlFor="cat-name" className="block text-xs font-medium text-[#5A473E]">
              Category Name *
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Hair Care"
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cat-desc" className="block text-xs font-medium text-[#5A473E]">
              Description *
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview displayed on the website category header..."
              className="w-full px-3.5 py-2 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] focus:outline-none focus:border-[#9B6364] focus:bg-white"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-[#2B1D17] cursor-pointer">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
              className="rounded border-[#C9B9AA] text-[#3D2720]"
            />
            <span>Visible on customer website</span>
          </label>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Category"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Existing services in this category will remain in the catalog until reassigned.`}
      />
    </div>
  );
};