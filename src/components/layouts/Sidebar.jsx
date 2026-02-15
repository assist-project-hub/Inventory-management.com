import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Tags,
  Users,
  BarChart3,
  ClipboardList,
  Settings,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const menuItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/pos', label: 'POS (Sales)', icon: ShoppingCart },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/sales-report', label: 'Sales Report', icon: BarChart3 },
  { to: '/admin/stock-report', label: 'Stock Report', icon: ClipboardList },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const Sidebar = ({ isMobileOpen, onClose }) => {
  const { currentUser, logout } = useAuth();

  return (
    <aside
      className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-slate-900 text-white transition-transform duration-300 transform ${
        isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
          <LayoutDashboard size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight">Nexus POS</span>
      </div>

      <nav className="px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) =>
              `w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all ${
                isActive ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50' : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`
            }
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="absolute bottom-8 left-0 w-full px-8">
        <div className="p-4 bg-slate-800 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-xs font-bold uppercase shrink-0">
            {currentUser?.name?.slice(0, 2) || 'AD'}
          </div>
          <div className="flex-1 overflow-hidden min-w-0">
            <p className="text-sm font-bold truncate">{currentUser?.name || 'Admin'}</p>
            <p className="text-[10px] text-slate-500 truncate">{currentUser?.email || ''}</p>
          </div>
          <button
            onClick={logout}
            className="text-slate-400 hover:text-red-400 transition-colors shrink-0 p-1"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
};
