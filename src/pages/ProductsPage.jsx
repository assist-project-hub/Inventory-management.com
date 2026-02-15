import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Package, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const initialFormData = { name: '', categoryId: '', sku: '', purchasePrice: 0, sellingPrice: 0, stock: 0, image: null };

export const ProductsPage = () => {
  const { products, setProducts, categories } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  useEffect(() => {
    if (editing) {
      setFormData({
        name: editing.name,
        categoryId: editing.categoryId || '',
        sku: editing.sku || '',
        purchasePrice: editing.purchasePrice || 0,
        sellingPrice: editing.sellingPrice || 0,
        stock: editing.stock || 0,
        image: editing.image || null,
      });
    } else setFormData(initialFormData);
  }, [editing, isOpen]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setFormData((prev) => ({ ...prev, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const data = {
      name: formData.name.trim(),
      categoryId: formData.categoryId || null,
      sku: formData.sku.trim(),
      purchasePrice: Number(formData.purchasePrice) || 0,
      sellingPrice: Number(formData.sellingPrice) || 0,
      stock: Number(formData.stock) || 0,
      image: formData.image,
    };

    if (editing) {
      const updated = localStorageDB.update(DB_KEYS.PRODUCTS, editing.id, data);
      if (updated) setProducts(products.map((p) => (p.id === editing.id ? updated : p)));
    } else {
      const created = localStorageDB.insert(DB_KEYS.PRODUCTS, data);
      setProducts([...products, created]);
    }
    setIsOpen(false);
    setEditing(null);
  };

  const handleDelete = (id) => {
    localStorageDB.remove(DB_KEYS.PRODUCTS, id);
    setProducts(products.filter((p) => p.id !== id));
    setDeleteTarget(null);
  };

  const filtered = products.filter((p) => {
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku || '').toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === 'all' || p.categoryId === filterCategory;
    return matchSearch && matchCat;
  });

  const getCategoryName = (id) => categories.find((c) => c.id === id)?.name || '-';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="text-emerald-600" /> Products
          </h2>
          <p className="text-sm text-slate-500">Manage your product inventory</p>
        </div>
        <Button onClick={() => { setEditing(null); setIsOpen(true); }}>
          <Plus size={18} /> Add Product
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
            placeholder="Search products by name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-4 py-2 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b text-slate-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Image</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Buy / Sell</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center">
                      {p.image ? (
                        <img src={p.image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Package size={20} className="text-slate-400" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700">{p.name}</td>
                  <td className="px-6 py-4 text-slate-600">{getCategoryName(p.categoryId)}</td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-xs">{p.sku}</td>
                  <td className="px-6 py-4 text-slate-600">{p.purchasePrice} / {p.sellingPrice}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock < 5 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setEditing(p); setIsOpen(true); }} className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50"><Edit size={16} /></button>
                      <button onClick={() => setDeleteTarget(p)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal title={editing ? 'Edit Product' : 'Add Product'} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Product Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">Category</label>
            <select
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-sm"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <Input label="SKU" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Purchase Price" type="number" min="0" step="0.01" value={formData.purchasePrice || ''} onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })} />
            <Input label="Selling Price" type="number" min="0" step="0.01" value={formData.sellingPrice || ''} onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })} />
          </div>
          <Input label="Stock" type="number" min="0" value={formData.stock || ''} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} />
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-1.5">Product Image</label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-lg bg-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                {formData.image ? (
                  <img src={formData.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Package size={24} className="text-slate-400" />
                )}
              </div>
              <input type="file" accept="image/*" onChange={handleImageChange} className="text-sm" />
            </div>
          </div>
          <div className="pt-4 flex gap-3">
            <Button variant="outline" className="flex-1" type="button" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button className="flex-1" type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        title="Delete Product"
        message={deleteTarget ? `Delete "${deleteTarget.name}"? This cannot be undone.` : ''}
      />
    </div>
  );
};
