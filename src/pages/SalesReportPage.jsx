import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';

export const SalesReportPage = () => {
  const { orders, settings } = useApp();
  const [range, setRange] = useState('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const filteredOrders = useMemo(() => {
    const now = new Date();
    return orders.filter((o) => {
      const d = new Date(o.date);
      if (range === 'today') return d.toDateString() === now.toDateString();
      if (range === 'week') return now - d < 7 * 24 * 60 * 60 * 1000;
      if (range === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (range === 'custom' && customStart && customEnd) {
        const start = new Date(customStart);
        const end = new Date(customEnd);
        return d >= start && d <= end;
      }
      return true;
    });
  }, [orders, range, customStart, customEnd]);

  const totalSales = filteredOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const totalProfit = filteredOrders.reduce((sum, o) => {
    const orderProfit = (o.items || []).reduce((pSum, item) => pSum + ((item.price - (item.purchasePrice || 0)) * item.qty), 0);
    return sum + orderProfit;
  }, 0);

  const currency = settings.currency || '$';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="text-emerald-600" /> Sales Report
          </h2>
          <p className="text-sm text-slate-500">Analyze your business performance</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200">
            {['today', 'week', 'month', 'all'].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all capitalize ${
                  range === r ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <button
            onClick={() => setRange('custom')}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${
              range === 'custom' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Custom
          </button>
          {range === 'custom' && (
            <div className="flex gap-2 items-center">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-emerald-600 text-white border-none">
          <p className="text-emerald-100 text-sm font-medium">Revenue ({range})</p>
          <h3 className="text-4xl font-bold mt-2">{currency}{totalSales.toLocaleString()}</h3>
        </Card>
        <Card className="bg-slate-900 text-white border-none">
          <p className="text-slate-400 text-sm font-medium">Gross Profit ({range})</p>
          <h3 className="text-4xl font-bold mt-2">{currency}{totalProfit.toLocaleString()}</h3>
        </Card>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b text-slate-500 text-xs font-bold">
              <tr>
                <th className="px-6 py-4">Invoice</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-right text-emerald-600">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No orders in selected period
                  </td>
                </tr>
              ) : (
                [...filteredOrders].reverse().map((o) => {
                  const profit = (o.items || []).reduce((s, i) => s + ((i.price - (i.purchasePrice || 0)) * i.qty), 0);
                  return (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono font-medium">{o.invoiceNo || o.id}</td>
                      <td className="px-6 py-4 text-slate-500">{new Date(o.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4">{localStorageDB.findById(DB_KEYS.CUSTOMERS, o.customerId)?.name || 'Guest'}</td>
                      <td className="px-6 py-4 text-right font-bold">{currency}{(o.totalAmount || 0).toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-emerald-600 font-bold">{currency}{profit.toLocaleString()}</td>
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
