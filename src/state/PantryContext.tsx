/**
 * App-wide state: the list of items, shared by all three screens through React
 * Context. Every change is written to storage right away, so nothing is lost if
 * the app is killed.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PantryItem } from '../types';
import { loadItems, saveItems } from '../storage/pantryStorage';

type NewItem = Omit<PantryItem, 'id' | 'createdAt'>;

interface PantryContextValue {
  items: PantryItem[];
  loaded: boolean;
  addItem: (fields: NewItem) => void;
  updateItem: (id: string, fields: NewItem) => void;
  deleteItem: (id: string) => void;
  getItem: (id: string) => PantryItem | undefined;
}

const PantryContext = createContext<PantryContextValue | null>(null);

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function PantryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Read the saved list once, when the app starts.
  useEffect(() => {
    loadItems()
      .then(setItems)
      .finally(() => setLoaded(true));
  }, []);

  // Save after every change. The `loaded` check stops the initial empty []
  // from overwriting the saved data before it has been read.
  useEffect(() => {
    if (loaded) {
      saveItems(items).catch((e) => console.warn('Could not save items', e));
    }
  }, [items, loaded]);

  const addItem = useCallback((fields: NewItem) => {
    setItems((prev) => [...prev, { ...fields, id: newId(), createdAt: new Date().toISOString() }]);
  }, []);

  const updateItem = useCallback((id: string, fields: NewItem) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...fields } : item)));
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const getItem = useCallback((id: string) => items.find((item) => item.id === id), [items]);

  const value = useMemo(
    () => ({ items, loaded, addItem, updateItem, deleteItem, getItem }),
    [items, loaded, addItem, updateItem, deleteItem, getItem],
  );

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry(): PantryContextValue {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error('usePantry must be used inside <PantryProvider>');
  return ctx;
}
