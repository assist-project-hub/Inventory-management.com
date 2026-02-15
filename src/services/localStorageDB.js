const DB_KEYS = {
  USERS: 'users',
  PRODUCTS: 'products',
  CATEGORIES: 'categories',
  CUSTOMERS: 'customers',
  ORDERS: 'orders',
  SETTINGS: 'settings',
  CURRENT_USER: 'currentUser',
};

const safeParse = (key, defaultValue = []) => {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return defaultValue;
    const parsed = JSON.parse(item);
    return parsed ?? defaultValue;
  } catch {
    return defaultValue;
  }
};

const generateId = () => crypto.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const localStorageDB = {
  init: () => {
    if (!localStorage.getItem(DB_KEYS.USERS)) {
      const defaultAdmin = {
        id: generateId(),
        name: 'Admin User',
        email: 'admin@store.com',
        password: '123456',
      };
      localStorage.setItem(DB_KEYS.USERS, JSON.stringify([defaultAdmin]));
    }
    if (!localStorage.getItem(DB_KEYS.CATEGORIES)) {
      const defaultCategories = [
        { id: generateId(), name: 'Electronics' },
        { id: generateId(), name: 'Groceries' },
      ];
      localStorage.setItem(DB_KEYS.CATEGORIES, JSON.stringify(defaultCategories));
    }
    if (!localStorage.getItem(DB_KEYS.PRODUCTS)) {
      const categories = safeParse(DB_KEYS.CATEGORIES, []);
      const cat1 = categories[0]?.id || generateId();
      const cat2 = categories[1]?.id || generateId();
      const defaultProducts = [
        {
          id: generateId(),
          name: 'MacBook Air',
          categoryId: cat1,
          sku: 'LAP-001',
          purchasePrice: 800,
          sellingPrice: 999,
          stock: 15,
          image: null,
        },
        {
          id: generateId(),
          name: 'Coffee Beans',
          categoryId: cat2,
          sku: 'GRO-050',
          purchasePrice: 5,
          sellingPrice: 12,
          stock: 4,
          image: null,
        },
      ];
      localStorage.setItem(DB_KEYS.PRODUCTS, JSON.stringify(defaultProducts));
    }
    if (!localStorage.getItem(DB_KEYS.CUSTOMERS)) {
      const defaultCustomers = [
        {
          id: generateId(),
          name: 'Walk-in Customer',
          phone: '000000',
          email: 'walkin@store.com',
          address: 'N/A',
        },
      ];
      localStorage.setItem(DB_KEYS.CUSTOMERS, JSON.stringify(defaultCustomers));
    }
    if (!localStorage.getItem(DB_KEYS.ORDERS)) {
      localStorage.setItem(DB_KEYS.ORDERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(DB_KEYS.SETTINGS)) {
      const defaultSettings = {
        storeName: 'Nexus Point',
        storeAddress: '123 Tech Avenue',
        phone: '555-0199',
        currency: '$',
      };
      localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(defaultSettings));
    }
  },

  getAll: (key) => {
    if (key === DB_KEYS.SETTINGS) {
      return safeParse(key, {});
    }
    return safeParse(key, []);
  },

  insert: (key, data) => {
    if (key === DB_KEYS.SETTINGS) return null;
    const items = safeParse(key, []);
    const newItem = { ...data, id: data.id || generateId(), createdAt: new Date().toISOString() };
    items.push(newItem);
    localStorage.setItem(key, JSON.stringify(items));
    return newItem;
  },

  update: (key, id, data) => {
    if (key === DB_KEYS.SETTINGS) return null;
    const items = safeParse(key, []);
    const index = items.findIndex((i) => i.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
      localStorage.setItem(key, JSON.stringify(items));
      return items[index];
    }
    return null;
  },

  remove: (key, id) => {
    if (key === DB_KEYS.SETTINGS) return;
    const items = safeParse(key, []).filter((i) => i.id !== id);
    localStorage.setItem(key, JSON.stringify(items));
  },

  findById: (key, id) => {
    const items = safeParse(key, []);
    if (typeof items === 'object' && !Array.isArray(items)) return null;
    return items.find((i) => i.id === id) || null;
  },

  getSettings: () => safeParse(DB_KEYS.SETTINGS, {}),

  saveSettings: (data) => {
    const current = safeParse(DB_KEYS.SETTINGS, {});
    const merged = { ...current, ...data };
    localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(merged));
    return merged;
  },

  saveCurrentUser: (user) => {
    localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(user));
  },

  getCurrentUser: () => safeParse(DB_KEYS.CURRENT_USER, null),

  clearCurrentUser: () => {
    localStorage.removeItem(DB_KEYS.CURRENT_USER);
  },
};

export { DB_KEYS };
