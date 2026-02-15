import { ClipboardList } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/ui/Card';

export const StockReportPage = () => {
  const { products } = useApp();

  const getStatus = (stock) => {
    if (stock <= 0) return { label: 'Out of Stock', className: 'bg-red-100 text-red-700' };
    if (stock < 5) return { label: 'Low Stock', className: 'bg-amber-100 text-amber-700' };
    return { label: 'Normal', className: 'bg-emerald-100 text-emerald-700' };
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ClipboardList className="text-emerald-600" /> Stock Report
        </h2>
        <p className="text-sm text-slate-500">Monitor inventory levels and low stock alerts</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b text-slate-500 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Product Name</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    No products found
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const status = getStatus(p.stock);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-700">{p.name}</td>
                      <td className="px-6 py-4 text-slate-600 font-mono">{p.sku}</td>
                      <td className="px-6 py-4 font-bold text-slate-800">{p.stock}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${status.className}`}>{status.label}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
