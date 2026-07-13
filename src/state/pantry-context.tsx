import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { SEED_GROCERY, SEED_ITEMS, SEED_LOCATIONS } from '@/data/seed';
import { Category, GroceryItem, Location, PantryItem } from '@/types';

const STORAGE_KEY = 'pantry.state.v2';

export type PantryState = {
  locations: Location[];
  items: PantryItem[];
  grocery: GroceryItem[];
};

const SEED_STATE: PantryState = {
  locations: SEED_LOCATIONS,
  items: SEED_ITEMS,
  grocery: SEED_GROCERY,
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export type NewItem = {
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  threshold: number;
  locationId: string;
};

export type NewGrocery = {
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  targetLocationId: string;
};

export type PantryActions = {
  // locations
  addLocation: (name: string, emoji?: string) => Location;
  removeLocation: (id: string) => void;
  // items
  addItem: (item: NewItem) => PantryItem;
  updateItem: (id: string, patch: Partial<NewItem>) => void;
  adjustQuantity: (id: string, delta: number) => void;
  moveItem: (id: string, toLocationId: string) => void;
  removeItem: (id: string) => void;
  // grocery
  addGrocery: (item: NewGrocery) => GroceryItem;
  toggleGroceryChecked: (id: string) => void;
  removeGrocery: (id: string) => void;
  /** Move a grocery item into stock at its target location, merging with any existing item. */
  purchaseGrocery: (id: string) => void;
  purchaseAllChecked: () => number;
  resetDemo: () => void;
};

type ContextValue = {
  state: PantryState;
  loaded: boolean;
  actions: PantryActions;
  /** Always-current snapshot (synchronous) — used by the AI tool loop. */
  snapshot: () => PantryState;
};

const PantryContext = createContext<ContextValue | null>(null);

export function PantryProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<PantryState>(SEED_STATE);
  const [, bump] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Load persisted state on mount.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) ref.current = JSON.parse(raw);
        else await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_STATE));
      } catch {
        ref.current = SEED_STATE;
      } finally {
        setLoaded(true);
        bump((v) => v + 1);
      }
    })();
  }, []);

  const commit = (next: PantryState) => {
    ref.current = next;
    bump((v) => v + 1);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
  };

  const actions = useMemo<PantryActions>(() => {
    const get = () => ref.current;

    return {
      addLocation(name, emoji = '📦') {
        const loc: Location = { id: makeId('loc'), name: name.trim() || 'New Location', emoji };
        commit({ ...get(), locations: [...get().locations, loc] });
        return loc;
      },
      removeLocation(id) {
        const s = get();
        commit({
          ...s,
          locations: s.locations.filter((l) => l.id !== id),
          items: s.items.filter((it) => it.locationId !== id),
        });
      },
      addItem(item) {
        const created: PantryItem = { ...item, id: makeId('item') };
        commit({ ...get(), items: [created, ...get().items] });
        return created;
      },
      updateItem(id, patch) {
        const s = get();
        commit({ ...s, items: s.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) });
      },
      adjustQuantity(id, delta) {
        const s = get();
        commit({
          ...s,
          items: s.items.map((it) =>
            it.id === id ? { ...it, quantity: Math.max(0, it.quantity + delta) } : it,
          ),
        });
      },
      moveItem(id, toLocationId) {
        const s = get();
        commit({ ...s, items: s.items.map((it) => (it.id === id ? { ...it, locationId: toLocationId } : it)) });
      },
      removeItem(id) {
        const s = get();
        commit({ ...s, items: s.items.filter((it) => it.id !== id) });
      },
      addGrocery(item) {
        const created: GroceryItem = { ...item, id: makeId('groc'), checked: false };
        commit({ ...get(), grocery: [created, ...get().grocery] });
        return created;
      },
      toggleGroceryChecked(id) {
        const s = get();
        commit({
          ...s,
          grocery: s.grocery.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g)),
        });
      },
      removeGrocery(id) {
        const s = get();
        commit({ ...s, grocery: s.grocery.filter((g) => g.id !== id) });
      },
      purchaseGrocery(id) {
        const s = get();
        const g = s.grocery.find((x) => x.id === id);
        if (!g) return;
        const items = mergeIntoStock(s.items, g);
        commit({ ...s, items, grocery: s.grocery.filter((x) => x.id !== id) });
      },
      purchaseAllChecked() {
        const s = get();
        const checked = s.grocery.filter((g) => g.checked);
        if (checked.length === 0) return 0;
        let items = s.items;
        for (const g of checked) items = mergeIntoStock(items, g);
        commit({ ...s, items, grocery: s.grocery.filter((g) => !g.checked) });
        return checked.length;
      },
      resetDemo() {
        commit(SEED_STATE);
      },
    };
  }, []);

  const value: ContextValue = {
    state: ref.current,
    loaded,
    actions,
    snapshot: () => ref.current,
  };

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

/** Add a purchased grocery item into the stock list, merging with a same-name item in the same location. */
function mergeIntoStock(items: PantryItem[], g: GroceryItem): PantryItem[] {
  const existing = items.find(
    (it) =>
      it.locationId === g.targetLocationId && it.name.toLowerCase() === g.name.toLowerCase(),
  );
  if (existing) {
    return items.map((it) =>
      it.id === existing.id ? { ...it, quantity: it.quantity + g.quantity } : it,
    );
  }
  const created: PantryItem = {
    id: makeId('item'),
    name: g.name,
    category: g.category,
    quantity: g.quantity,
    unit: g.unit,
    threshold: 1,
    locationId: g.targetLocationId,
  };
  return [created, ...items];
}

export function usePantry(): ContextValue {
  const ctx = useContext(PantryContext);
  if (!ctx) throw new Error('usePantry must be used within a PantryProvider');
  return ctx;
}
