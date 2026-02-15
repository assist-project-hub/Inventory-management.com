import { useNavigate } from 'react-router-dom';
import { Package, Users, ShoppingCart, BarChart3, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const Dashboard = () => {
  const { products, customers, orders, settings } = useApp();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];
  const todaySales = orders.filter((o) => o.date?.startsWith?.(today)).reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const lowStock = products.filter((p) => p.stock < 5).length;

  const monthStart = new Date();
  monthStart.setDate(1);
  const monthSales = orders
    .filter((o) => o.date && new Date(o.date) >= monthStart)
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const stats = [
    { label: 'Total Products', val: products.length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Total Customers', val: customers.length, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Today Sales', val: `${settings.currency || '$'}${todaySales.toLocaleString()}`, icon: ShoppingCart, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Monthly Sales', val: `${settings.currency || '$'}${monthSales.toLocaleString()}`, icon: BarChart3, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Low Stock Items', val: lowStock, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  const recentOrders = [...orders].slice(-5).reverse();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {stats.map((s, i) => (
          <Card key={i} className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${s.bg} ${s.color}`}>
              <s.icon size={24} />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{s.label}</p>
              <p className="text-2xl font-bold text-slate-800">{s.val}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800">Recent Transactions</h3>
              <Button variant="outline" className="text-xs" onClick={() => navigate('/admin/sales-report')}>
                View All
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-slate-500 border-b">
                  <tr>
                    <th className="pb-3 font-medium">Invoice</th>
                    <th className="pb-3 font-medium">Customer</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-slate-400">
                        No recent orders
                      </td>
                    </tr>
                  ) : (
                    recentOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-4 font-mono text-emerald-600 font-medium">{o.invoiceNo || o.id}</td>
                        <td className="py-4 text-slate-600">{localStorageDB.findById(DB_KEYS.CUSTOMERS, o.customerId)?.name || 'Guest'}</td>
                        <td className="py-4 text-right font-bold text-slate-800">
                          {settings.currency || '$'}
                          {(o.totalAmount || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800">Stock Alerts</h3>
            <span className="px-2 py-1 bg-red-100 text-red-600 text-[10px] font-bold rounded uppercase">Critical</span>
          </div>
          <div className="space-y-4">
            {products
              .filter((p) => p.stock < 5)
              .slice(0, 6)
              .map((p) => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-lg border border-dashed border-slate-200">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">{p.name}</p>
                    <p className="text-xs text-slate-400">SKU: {p.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-500">{p.stock} left</p>
                    <div className="w-12 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                      <div className="bg-red-500 h-full" style={{ width: `${Math.min(100, (p.stock / 5) * 100)}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            {lowStock === 0 && <p className="text-center text-slate-400 py-10 text-sm">All stock levels healthy!</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};
