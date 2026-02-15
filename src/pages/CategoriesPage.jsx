import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Tags } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';

export const CategoriesPage = () => {
  const { categories, setCategories } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({ name: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (editing) setFormData({ name: editing.name });
    else setFormData({ name: '' });
  }, [editing, isOpen]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editing) {
      const updated = localStorageDB.update(DB_KEYS.CATEGORIES, editing.id, { name: formData.name.trim() });
      if (updated) setCategories(categories.map((c) => (c.id === editing.id ? updated : c)));
    } else {
      const created = localStorageDB.insert(DB_KEYS.CATEGORIES, { name: formData.name.trim() });
      setCategories([...categories, created]);
    }
    setIsOpen(false);
    setEditing(null);
  };

  const handleDelete = (id) => {
    localStorageDB.remove(DB_KEYS.CATEGORIES, id);
    setCategories(categories.filter((c) => c.id !== id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Tags className="text-emerald-600" /> Categories
          </h2>
          <p className="text-sm text-slate-500">Manage your product categories</p>
        </div>
        <Button onClick={() => { setEditing(null); setIsOpen(true); }}>
          <Plus size={18} /> Add Category
        </Button>
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b text-slate-500 text-xs font-bold uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-700 font-medium">{cat.name}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => { setEditing(cat); setIsOpen(true); }}
                      className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50"
                      aria-label="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(cat)}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal title={editing ? 'Edit Category' : 'Add Category'} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Category Name" value={formData.name} onChange={(e) => setFormData({ name: e.target.value })} required />
          <div className="pt-4 flex gap-3">
            <Button variant="outline" className="flex-1" type="button" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button className="flex-1" type="submit">
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)}
        title="Delete Category"
        message={deleteTarget ? `Are you sure you want to delete "${deleteTarget.name}"?` : ''}
      />
    </div>
  );
};
