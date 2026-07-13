export type Category =
  | 'Produce'
  | 'Dairy'
  | 'Meat'
  | 'Grains'
  | 'Canned'
  | 'Spices'
  | 'Snacks'
  | 'Beverages'
  | 'Frozen'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Produce',
  'Dairy',
  'Meat',
  'Grains',
  'Canned',
  'Spices',
  'Snacks',
  'Beverages',
  'Frozen',
  'Other',
];

export const CATEGORY_EMOJI: Record<Category, string> = {
  Produce: '🥦',
  Dairy: '🧀',
  Meat: '🥩',
  Grains: '🌾',
  Canned: '🥫',
  Spices: '🧂',
  Snacks: '🍪',
  Beverages: '🧃',
  Frozen: '🧊',
  Other: '📦',
};

export function isCategory(value: string): value is Category {
  return (CATEGORIES as string[]).includes(value);
}

/** A place in the house where food is stored (Pantry, Fridge, Freezer, Garage…). */
export type Location = {
  id: string;
  name: string;
  emoji: string;
};

export type PantryItem = {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  /** When quantity is at or below this, the item is "low" and needs restocking. */
  threshold: number;
  /** Which storage location this item lives in. */
  locationId: string;
};

export type GroceryItem = {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  unit: string;
  /** Where this item should be stored once purchased and moved into stock. */
  targetLocationId: string;
  checked: boolean;
};

export function isLow(item: PantryItem): boolean {
  return item.quantity <= item.threshold;
}

export function isOut(item: PantryItem): boolean {
  return item.quantity <= 0;
}
