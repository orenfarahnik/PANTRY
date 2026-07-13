import { GroceryItem, Location, PantryItem } from '@/types';

export const SEED_LOCATIONS: Location[] = [
  { id: 'loc-pantry', name: 'Pantry', emoji: '🥫' },
  { id: 'loc-fridge', name: 'Fridge', emoji: '🧊' },
  { id: 'loc-freezer', name: 'Freezer', emoji: '❄️' },
  { id: 'loc-garage', name: 'Garage', emoji: '🚗' },
];

let c = 0;
const id = () => `seed-${c++}`;

export const SEED_ITEMS: PantryItem[] = [
  // Pantry
  { id: id(), name: 'White Rice', category: 'Grains', quantity: 4, unit: 'lbs', threshold: 2, locationId: 'loc-pantry' },
  { id: id(), name: 'Pasta', category: 'Grains', quantity: 6, unit: 'boxes', threshold: 2, locationId: 'loc-pantry' },
  { id: id(), name: 'Black Beans', category: 'Canned', quantity: 8, unit: 'cans', threshold: 3, locationId: 'loc-pantry' },
  { id: id(), name: 'Diced Tomatoes', category: 'Canned', quantity: 2, unit: 'cans', threshold: 3, locationId: 'loc-pantry' },
  { id: id(), name: 'Olive Oil', category: 'Other', quantity: 1, unit: 'bottle', threshold: 1, locationId: 'loc-pantry' },
  { id: id(), name: 'Sea Salt', category: 'Spices', quantity: 1, unit: 'jar', threshold: 1, locationId: 'loc-pantry' },
  { id: id(), name: 'Coffee Beans', category: 'Beverages', quantity: 1, unit: 'bag', threshold: 1, locationId: 'loc-pantry' },
  { id: id(), name: 'Tortilla Chips', category: 'Snacks', quantity: 2, unit: 'bags', threshold: 1, locationId: 'loc-pantry' },
  // Fridge
  { id: id(), name: 'Whole Milk', category: 'Dairy', quantity: 2, unit: 'cartons', threshold: 1, locationId: 'loc-fridge' },
  { id: id(), name: 'Greek Yogurt', category: 'Dairy', quantity: 0, unit: 'cups', threshold: 2, locationId: 'loc-fridge' },
  { id: id(), name: 'Eggs', category: 'Dairy', quantity: 12, unit: 'pcs', threshold: 6, locationId: 'loc-fridge' },
  { id: id(), name: 'Spinach', category: 'Produce', quantity: 1, unit: 'bag', threshold: 1, locationId: 'loc-fridge' },
  { id: id(), name: 'Chicken Breast', category: 'Meat', quantity: 3, unit: 'lbs', threshold: 1, locationId: 'loc-fridge' },
  { id: id(), name: 'Sparkling Water', category: 'Beverages', quantity: 9, unit: 'cans', threshold: 4, locationId: 'loc-fridge' },
  // Freezer
  { id: id(), name: 'Frozen Peas', category: 'Frozen', quantity: 0, unit: 'bags', threshold: 1, locationId: 'loc-freezer' },
  { id: id(), name: 'Ice Cream', category: 'Frozen', quantity: 1, unit: 'tub', threshold: 1, locationId: 'loc-freezer' },
  { id: id(), name: 'Ground Beef', category: 'Meat', quantity: 2, unit: 'lbs', threshold: 1, locationId: 'loc-freezer' },
  // Garage
  { id: id(), name: 'Bulk Paper Towels', category: 'Other', quantity: 6, unit: 'rolls', threshold: 2, locationId: 'loc-garage' },
  { id: id(), name: 'Canned Soup', category: 'Canned', quantity: 10, unit: 'cans', threshold: 4, locationId: 'loc-garage' },
  { id: id(), name: 'Bottled Water', category: 'Beverages', quantity: 24, unit: 'bottles', threshold: 8, locationId: 'loc-garage' },
];

export const SEED_GROCERY: GroceryItem[] = [
  { id: id(), name: 'Bananas', category: 'Produce', quantity: 6, unit: 'pcs', targetLocationId: 'loc-fridge', checked: false },
  { id: id(), name: 'Greek Yogurt', category: 'Dairy', quantity: 4, unit: 'cups', targetLocationId: 'loc-fridge', checked: false },
  { id: id(), name: 'Frozen Peas', category: 'Frozen', quantity: 2, unit: 'bags', targetLocationId: 'loc-freezer', checked: false },
];
