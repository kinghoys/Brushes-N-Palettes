'use client';

import { useState, useTransition } from 'react';
import { createProduct, updateProduct, deleteProduct } from '@/src/app/actions/catalog';
import { uploadCatalogImage } from '@/src/app/actions/uploadMedia';
import { FiEdit2, FiTrash2, FiPlus, FiX } from 'react-icons/fi';
import Image from 'next/image';

interface Product {
  id: string;
  catalog_id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  customizable: boolean;
  images: string[];
  artist_name: string;
  catalogs?: { id: string; name: string } | null;
}

interface Category {
  id: string;
  name: string;
}

export default function ProductsClient({
  initialProducts,
  categories,
}: {
  initialProducts: any[];
  categories: Category[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: 0,
    stock: 1,
    catalog_id: '',
    artist_name: 'Brushes and Palettes',
    customizable: false,
    images: [] as string[],
  });

  const [uploading, setUploading] = useState(false);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      description: '',
      price: 0,
      stock: 1,
      catalog_id: categories[0]?.id || '',
      artist_name: 'Brushes and Palettes',
      customizable: false,
      images: [],
    });
    setIsOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      title: p.title,
      description: p.description || '',
      price: Number(p.price),
      stock: p.stock,
      catalog_id: p.catalog_id || '',
      artist_name: p.artist_name || 'Brushes and Palettes',
      customizable: p.customizable || false,
      images: p.images || [],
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
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, res.url!],
        }));
      } else {
        alert('Upload failed: ' + res.error);
      }
    } catch (err: any) {
      alert('Upload error: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || formData.price <= 0) return;

    startTransition(async () => {
      if (editingProduct) {
        // Update
        const res = await updateProduct(editingProduct.id, formData);
        if (res.success && res.data) {
          setProducts(prev =>
            prev.map(p =>
              p.id === editingProduct.id
                ? {
                    ...p,
                    ...formData,
                    catalogs: categories.find(c => c.id === formData.catalog_id)
                      ? {
                          id: formData.catalog_id,
                          name: categories.find(c => c.id === formData.catalog_id)!.name,
                        }
                      : null,
                  }
                : p
            )
          );
          setIsOpen(false);
        } else {
          alert('Error: ' + res.error);
        }
      } else {
        // Create
        const res = await createProduct(formData);
        if (res.success && res.data) {
          const newProd: Product = {
            ...res.data,
            catalogs: categories.find(c => c.id === formData.catalog_id)
              ? {
                  id: formData.catalog_id,
                  name: categories.find(c => c.id === formData.catalog_id)!.name,
                }
              : null,
          };
          setProducts(prev => [newProd, ...prev]);
          setIsOpen(false);
        } else {
          alert('Error: ' + res.error);
        }
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    const res = await deleteProduct(id);
    if (res.success) {
      setProducts(prev => prev.filter(p => p.id !== id));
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
          Add Product
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400 font-semibold bg-secondary/20">
                <th className="p-4 pl-6">Preview</th>
                <th className="p-4">Title</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) => (
                <tr key={p.id} className="text-primary hover:bg-secondary/10 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-secondary border border-gray-100">
                      {p.images && p.images[0] ? (
                        <Image src={p.images[0]} alt={p.title} fill className="object-cover" sizes="48px" unoptimized />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs">🎨</div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 font-bold">{p.title}</td>
                  <td className="p-4 text-gray-500 font-medium">{p.catalogs?.name || 'Uncategorized'}</td>
                  <td className="p-4 font-bold text-accent">₹{Number(p.price).toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      p.stock === 0
                        ? 'bg-red-50 text-red-700'
                        : p.stock <= 3
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-50 text-emerald-800'
                    }`}>
                      {p.stock} units
                    </span>
                  </td>
                  <td className="p-4 text-right pr-6 space-x-2">
                    <button
                      onClick={() => openEditModal(p)}
                      className="p-2 bg-secondary text-primary hover:text-accent hover:bg-accent/15 rounded-lg transition-all"
                      title="Edit Product"
                    >
                      <FiEdit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="p-2 bg-secondary text-primary hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete Product"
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
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative border border-gray-100 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-primary rounded-full hover:bg-secondary transition-all"
            >
              <FiX size={18} />
            </button>

            <h2 className="font-serif text-xl font-bold text-primary mb-6">
              {editingProduct ? 'Edit Product' : 'Create Product'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="E.g., Autumn Glow"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Category *</label>
                  <select
                    value={formData.catalog_id}
                    onChange={e => setFormData({ ...formData, catalog_id: e.target.value })}
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                    placeholder="Price in INR"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Inventory (Stock) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stock}
                    onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })}
                    placeholder="Available stock quantity"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-400 block mb-1">Artist Name</label>
                  <input
                    type="text"
                    value={formData.artist_name}
                    onChange={e => setFormData({ ...formData, artist_name: e.target.value })}
                    placeholder="Artist's Name"
                    className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex items-center pt-6 pl-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.customizable}
                      onChange={e => setFormData({ ...formData, customizable: e.target.checked })}
                      className="rounded text-accent focus:ring-accent border-gray-300 w-4 h-4"
                    />
                    <span className="text-sm font-semibold text-gray-700">Customizable (Wall/Size visualizer active)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-400 block mb-1">Description</label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detail the medium, inspiration, details of the painting..."
                  className="w-full bg-secondary border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-primary focus:border-accent focus:outline-none resize-none"
                />
              </div>

              {/* Product Images */}
              <div>
                <label className="text-xs font-semibold text-gray-400 block mb-2">Product Images</label>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-xl border border-gray-200 overflow-hidden bg-secondary">
                      <Image src={img} alt="preview" fill className="object-cover" unoptimized />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-0.5 right-0.5 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5"
                      >
                        <FiX size={10} />
                      </button>
                    </div>
                  ))}
                  
                  <label className="w-16 h-16 rounded-xl border border-dashed border-gray-300 hover:border-accent flex flex-col items-center justify-center cursor-pointer bg-secondary/20 text-gray-400 hover:text-accent transition-colors">
                    {uploading ? (
                      <span className="text-xs font-semibold">...</span>
                    ) : (
                      <>
                        <FiPlus size={16} />
                        <span className="text-[10px] mt-0.5">Upload</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t">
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
                  {isPending ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
