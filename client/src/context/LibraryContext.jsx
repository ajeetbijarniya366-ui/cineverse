import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';

const LibraryContext = createContext(null);
const empty = { watchlist: [], favorites: [], history: [] };

export const LibraryProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState(empty);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setState(empty);
      return;
    }
    try {
      const { data } = await api.get('/library/state');
      setState(data.data);
    } catch {
      // Keep the previous state when offline.
    }
  }, [isAuthenticated]);

  useEffect(() => { refresh(); }, [refresh, user?._id]);

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
};

export const useLibrary = () => useContext(LibraryContext) || { ...empty, refresh: () => {} };