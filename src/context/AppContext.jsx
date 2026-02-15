import { createContext, useContext, useState, useEffect } from 'react';
import { localStorageDB, DB_KEYS } from '../services/localStorageDB';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settings, setSettings] = useState({});
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorageDB.init();
    const user = localStorageDB.getCurrentUser();
    if (user) setCurrentUser(user);

    setProducts(localStorageDB.getAll(DB_KEYS.PRODUCTS));
    setCategories(localStorageDB.getAll(DB_KEYS.CATEGORIES));
    setCustomers(localStorageDB.getAll(DB_KEYS.CUSTOMERS));
    setOrders(localStorageDB.getAll(DB_KEYS.ORDERS));
    setSettings(localStorageDB.getSettings());

    setLoading(false);
  }, []);

  const refreshProducts = () => setProducts(localStorageDB.getAll(DB_KEYS.PRODUCTS));
  const refreshOrders = () => setOrders(localStorageDB.getAll(DB_KEYS.ORDERS));
  const refreshCategories = () => setCategories(localStorageDB.getAll(DB_KEYS.CATEGORIES));
  const refreshCustomers = () => setCustomers(localStorageDB.getAll(DB_KEYS.CUSTOMERS));
  const refreshSettings = () => setSettings(localStorageDB.getSettings());

  const value = {
    products,
    setProducts,
    categories,
    setCategories,
    customers,
    setCustomers,
    orders,
    setOrders,
    settings,
    setSettings,
    currentUser,
    setCurrentUser,
    loading,
    refreshProducts,
    refreshOrders,
    refreshCategories,
    refreshCustomers,
    refreshSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
