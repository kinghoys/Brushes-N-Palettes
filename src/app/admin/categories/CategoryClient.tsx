'use client';

import { useState, useTransition } from 'react';
import { createCategory, updateCategory, deleteCategory } from '@/src/app/actions/catalog';
import { uploadCatalogImage } from '@/src/app/actions/uploadMedia';
import { FiEdit2, FiTrash2, FiPlus, FiX } from 'react-icons/fi';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  emoji: string;
  cover_image: string;
  product_count: number;
}

export default function CategoryClient({ initialCategories }: { initialCategories: Category[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    emoji: '',
    cover_image: '',
  });

  const [uploading, setUploading] = useState(false);

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', slug: '', description: '', emoji: '', cover_image: '' });
    setIsOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description,
      emoji: category.emoji,
      cover_image: category.cover_image,
    });
    setIsOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const data = new FormData();
      data.append('file', files[0]);
      const res = await uploadCatalogImage(data);
      if (res.success && res.url) {
        setFormData(prev => ({ ...prev, cover_image: res.url! }));
      } else {
        alert('Upload failed: ' + res.error);
      }
    } catch (err: any) {
      alert('Upload error: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug) return;

    startTransition(async () => {
      if (editingCategory) {
        // Update
        const res = await updateCategory(editingCategory.id, formData);
        if (res.success && res.data) {
          setCategories(prev =>
            prev.map(c =>
              c.id === editingCategory.id
                ? { ...c, ...formData, cover_image: res.data.cover_image || formData.cover_image }
                : c
            )
          );
          setIsOpen(false);
        } else {
          alert('Error: ' + res.error);
        }
      } else {
        // Create
        const res = await createCategory(formData);
        if (res.success && res.data) {
          const newCat: Category = {
            id: res.data.id,
            name: res.data.name,
            slug: res.data.slug,
            description: res.data.description || '',
            emoji: res.data.emoji || '',
            cover_image: res.data.cover_image || '',
            product_count: 0
          };
          setCategories(prev => [...prev, newCat]);
          setIsOpen(false);
        } else {
          alert('Error: ' + res.error);
        }
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? All products under it will have category set to null.')) return;
    const res = await deleteCategory(id);
    if (res.success) {
      setCategories(prev => prev.filter(c => c.id !== id));
    } else {
      alert('Delete failed: ' + res.error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <button
          onClick={openAddModal}
          className="bg-accent hover:bg-primary text-white font-bold py-2.5 px-5 rounded-full text-sm transition-all shadow flex items-center gap-2"
        >
          <FiPlus />
          Add Category
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-secondary/20">
                <th className="p-4 pl-6">Emoji</th>
                <th className="p-4">Name</th>
                <th className="p-4">Slug</th>
                <th className="p-4">Product Count</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map((c) => (
                <tr key={c.id} className="text-primary hover:bg-secondary/10 transition-colors">
                  <td className="p-4 pl-6 text-xl">{c.emoji || '🎨'}</td>
                  <td className="p-4 font-bold">{c.name}</td>
                  <td className="p-4 text-gray-500 font-mono text-xs">{c.slug}</td>
                  <td className="p-4 text-gray-500 font-semibold">{c.product_count} products</td>
                  <td className="p-4 text-right pr-6 space-x-2">
                    <button
                      onClick={() => openEditModal(c)}
                      className="p-2 bg-secondary text-primary hover:text-accent hover:bg-accent/15 rounded-lg transition-all"
                      title="Edit Category"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-2 bg-secondary text-primary hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete Category"
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 bg-primary/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative border border-gray-100">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-primary rounded-full hover:bg-secondary transition-all"
            >
              <FiX size={18} />
            </button>

            <h2 className="font-serif text-xl font-bold text-primary mb-6">
              {editingCategory ? 'Edit Category' : 'Create Category'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-4 gap-4">
                <div className="col-span-1">
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Emoji</label>
                  <input
                    type="text"
                    value={formData.emoji}
                    onChange={e => setFormData({ ...formData, emoji: e.target.value })}
                    placeholder="🌅"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-3 py-2 text-sm text-center text-primary focus:border-accent focus:outline-none"
                  />
                </div>
                <div className="col-span-3">
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => {
                      const nameVal = e.target.value;
                      const slugVal = nameVal.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                      setFormData({ ...formData, name: nameVal, slug: slugVal });
                    }}
                    placeholder="Landscape Art"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-400 block mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={e => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="landscape-art"
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary font-mono text-xs focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-400 block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell us what this collection is about..."
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-400 block mb-1">Cover Image</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.cover_image}
                    onChange={e => setFormData({ ...formData, cover_image: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                  <label className="bg-primary hover:bg-accent text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center min-w-[80px]">
                    {uploading ? '...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-5 py-2.5 rounded-full text-sm transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="bg-accent hover:bg-primary disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-full text-sm transition-all"
                >
                  {isPending ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
