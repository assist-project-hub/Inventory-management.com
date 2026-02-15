import { useState } from 'react';
import { Search, ShoppingCart, Plus, X, Trash2, Package } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const POSPage = () => {
  const { products, customers, settings, setProducts, setOrders, categories } = useApp();
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState(customers[0]?.id || '');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) && (selectedCat === 'all' || p.categoryId === selectedCat)
  );

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock) return prev;
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.qty + delta);
          const original = products.find((p) => p.id === id);
          return newQty <= original.stock ? { ...item, qty: newQty } : item;
        }
        return item;
      })
    );
  };

  const removeFromCart = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const total = cart.reduce((sum, item) => sum + item.sellingPrice * item.qty, 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const invoiceNo = `INV-${Date.now().toString().slice(-6)}`;
    const order = {
      invoiceNo,
      date: new Date().toISOString(),
      customerId: selectedCustomer,
      items: cart.map((i) => ({
        productId: i.id,
        name: i.name,
        qty: i.qty,
        price: i.sellingPrice,
        purchasePrice: i.purchasePrice,
      })),
      totalAmount: total,
    };

    const created = localStorageDB.insert(DB_KEYS.ORDERS, order);

    cart.forEach((item) => {
      const prod = localStorageDB.findById(DB_KEYS.PRODUCTS, item.id);
      if (prod) localStorageDB.update(DB_KEYS.PRODUCTS, item.id, { stock: prod.stock - item.qty });
    });

    setProducts(localStorageDB.getAll(DB_KEYS.PRODUCTS));
    setOrders(localStorageDB.getAll(DB_KEYS.ORDERS));
    setCart([]);
    alert(`Checkout Successful! Invoice: ${invoiceNo}`);
  };

  const currency = settings.currency || '$';

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-180px)] min-h-[400px]">
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 pr-2 content-start">
          {filtered.map((p) => (
            <button
              key={p.id}
              disabled={p.stock <= 0}
              onClick={() => addToCart(p)}
              className={`text-left bg-white border border-slate-200 rounded-xl p-2 transition-all active:scale-95 hover:border-emerald-500 hover:shadow-md flex flex-col ${
                p.stock <= 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <div className="h-16 w-full bg-slate-50 rounded-lg mb-2 flex items-center justify-center text-slate-300 overflow-hidden shrink-0">
                {p.image ? (
                  <img src={p.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Package size={24} />
                )}
              </div>
              <p className="font-bold text-slate-800 truncate mb-1 text-xs leading-tight">{p.name}</p>
              <div className="flex items-center justify-between mt-auto">
                <span className="text-emerald-600 font-bold text-xs">{currency}{p.sellingPrice}</span>
                <span
                  className={`text-[10px] px-1 py-0.5 rounded font-bold shrink-0 ${
                    p.stock < 5 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  QTY: {p.stock}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="w-full lg:w-96 flex flex-col gap-4 shrink-0">
        <Card className="flex-1 flex flex-col p-0 overflow-hidden min-h-[400px]">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <ShoppingCart size={18} /> Current Order
            </h3>
            <span className="bg-slate-100 px-2 py-0.5 rounded-full text-xs font-bold text-slate-600">{cart.length} items</span>
          </div>

          <div className="p-4 border-b border-slate-200">
            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Customer</label>
            <select
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[120px]">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2 opacity-60 py-12">
                <ShoppingCart size={48} strokeWidth={1} />
                <p className="text-sm">Cart is empty</p>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-700 truncate">{item.name}</p>
                    <p className="text-xs text-slate-500">{currency}{item.sellingPrice} / unit</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="p-1.5 hover:text-emerald-600"
                      >
                        <X size={12} />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="p-1.5 hover:text-emerald-600"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1 text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-6 bg-slate-50 border-t border-slate-200 space-y-3">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{currency}{total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-800 font-bold text-xl">
              <span>Total</span>
              <span className="text-emerald-600">{currency}{total.toLocaleString()}</span>
            </div>
            <Button
              className="w-full py-4 text-base shadow-lg shadow-emerald-200 mt-2"
              disabled={cart.length === 0}
              onClick={handleCheckout}
            >
              Pay Now
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};
