import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const initialFormData = { name: '', phone: '', email: '', address: '' };

export const CustomersPage = () => {
  const { customers, setCustomers } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    if (editing) setFormData({ name: editing.name, phone: editing.phone || '', email: editing.email || '', address: editing.address || '' });
    else setFormData(initialFormData);
  }, [editing, isOpen]);

  const handleSave = (e) => {
    e.preventDefault();
    const data = { name: formData.name.trim(), phone: formData.phone.trim(), email: formData.email.trim(), address: formData.address.trim() };

    if (editing) {
      const updated = localStorageDB.update(DB_KEYS.CUSTOMERS, editing.id, data);
      if (updated) setCustomers(customers.map((c) => (c.id === editing.id ? updated : c)));
    } else {
      const created = localStorageDB.insert(DB_KEYS.CUSTOMERS, data);
      setCustomers([...customers, created]);
    }
    setIsOpen(false);
    setEditing(null);
  };

  const handleDelete = (id) => {
    localStorageDB.remove(DB_KEYS.CUSTOMERS, id);
    setCustomers(customers.filter((c) => c.id !== id));
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="text-emerald-600" /> Customers
          </h2>
          <p className="text-sm text-slate-500">Manage purchase customers (for invoices)</p>
        </div>
        <Button onClick={() => { setEditing(null); setIsOpen(true); }}>
          <Plus size={18} /> Add Customer
        </Button>
      </div>

      <Card className="overflow-hidden p-0">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b text-slate-500 text-xs font-bold uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Phone</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Address</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 text-slate-700 font-medium">{c.name}</td>
                <td className="px-6 py-4 text-slate-600">{c.phone}</td>
                <td className="px-6 py-4 text-slate-600">{c.email}</td>
                <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{c.address}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setEditing(c); setIsOpen(true); }} className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50"><Edit size={16} /></button>
                    <button onClick={() => setDeleteTarget(c)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal title={editing ? 'Edit Customer' : 'Add Customer'} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
          <Input label="Phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
          <Input label="Email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          <Input label="Address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
          <div className="pt-4 flex gap-3">
            <Button variant="outline" className="flex-1" type="button" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button className="flex-1" type="submit">Save</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={() => deleteTarget && handleDelete(deleteTarget.id)} title="Delete Customer" message={deleteTarget ? `Delete "${deleteTarget.name}"?` : ''} />
    </div>
  );
};
