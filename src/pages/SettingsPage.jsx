import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const SettingsPage = () => {
  const { settings, setSettings } = useApp();
  const [formData, setFormData] = useState({
    storeName: '',
    storeAddress: '',
    phone: '',
    currency: '$',
  });

  useEffect(() => {
    setFormData({
      storeName: settings.storeName || '',
      storeAddress: settings.storeAddress || '',
      phone: settings.phone || '',
      currency: settings.currency || '$',
    });
  }, [settings]);

  const handleSave = (e) => {
    e.preventDefault();
    const saved = localStorageDB.saveSettings(formData);
    setSettings(saved);
    alert('Settings saved successfully!');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Settings className="text-emerald-600" /> Settings
        </h2>
        <p className="text-sm text-slate-500">Store configuration</p>
      </div>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Store Name"
            value={formData.storeName}
            onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
          />
          <Input
            label="Store Address"
            value={formData.storeAddress}
            onChange={(e) => setFormData({ ...formData, storeAddress: e.target.value })}
          />
          <Input
            label="Phone"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label="Currency Symbol"
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
            placeholder="$"
          />
          <Button type="submit" className="w-full">
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
};
