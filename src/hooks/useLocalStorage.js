import { useState, useCallback } from 'react';
import { localStorageDB } from '../services/localStorageDB';

export const useLocalStorage = (key) => {
  const [value, setValue] = useState(() => localStorageDB.getAll(key));

  const refresh = useCallback(() => {
    setValue(localStorageDB.getAll(key));
  }, [key]);

  return [value, refresh];
};
