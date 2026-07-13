import { Category } from '@/types';

/**
 * A catalog of common buyable foods & goods. This is reference data (what CAN be
 * bought) — distinct from the user's stock/grocery (what they have/want). It powers
 * autocomplete in the add screens and tag-based associative search (e.g. searching
 * "cheese" matches Parmesan/Mozzarella/Cheddar via tags).
 */
export type CatalogEntry = {
  name: string;
  category: Category;
  unit: string;
  /** lowercase group/synonym tags used for associative search */
  tags: string[];
};

export const CATALOG: CatalogEntry[] = [
  // Produce
  { name: 'Bananas', category: 'Produce', unit: 'pcs', tags: ['fruit'] },
  { name: 'Apples', category: 'Produce', unit: 'pcs', tags: ['fruit'] },
  { name: 'Oranges', category: 'Produce', unit: 'pcs', tags: ['fruit', 'citrus'] },
  { name: 'Lemons', category: 'Produce', unit: 'pcs', tags: ['fruit', 'citrus'] },
  { name: 'Limes', category: 'Produce', unit: 'pcs', tags: ['fruit', 'citrus'] },
  { name: 'Grapes', category: 'Produce', unit: 'bunch', tags: ['fruit'] },
  { name: 'Strawberries', category: 'Produce', unit: 'pack', tags: ['fruit', 'berry', 'berries'] },
  { name: 'Blueberries', category: 'Produce', unit: 'pack', tags: ['fruit', 'berry', 'berries'] },
  { name: 'Raspberries', category: 'Produce', unit: 'pack', tags: ['fruit', 'berry', 'berries'] },
  { name: 'Avocados', category: 'Produce', unit: 'pcs', tags: ['fruit', 'vegetable'] },
  { name: 'Tomatoes', category: 'Produce', unit: 'pcs', tags: ['vegetable'] },
  { name: 'Potatoes', category: 'Produce', unit: 'lbs', tags: ['vegetable', 'root'] },
  { name: 'Sweet Potatoes', category: 'Produce', unit: 'lbs', tags: ['vegetable', 'root'] },
  { name: 'Onions', category: 'Produce', unit: 'pcs', tags: ['vegetable', 'root'] },
  { name: 'Garlic', category: 'Produce', unit: 'bulbs', tags: ['vegetable', 'aromatics'] },
  { name: 'Carrots', category: 'Produce', unit: 'lbs', tags: ['vegetable', 'root'] },
  { name: 'Celery', category: 'Produce', unit: 'bunch', tags: ['vegetable'] },
  { name: 'Broccoli', category: 'Produce', unit: 'heads', tags: ['vegetable', 'greens'] },
  { name: 'Cauliflower', category: 'Produce', unit: 'heads', tags: ['vegetable'] },
  { name: 'Spinach', category: 'Produce', unit: 'bag', tags: ['vegetable', 'greens', 'leafy'] },
  { name: 'Kale', category: 'Produce', unit: 'bunch', tags: ['vegetable', 'greens', 'leafy'] },
  { name: 'Lettuce', category: 'Produce', unit: 'heads', tags: ['vegetable', 'greens', 'leafy', 'salad'] },
  { name: 'Cucumber', category: 'Produce', unit: 'pcs', tags: ['vegetable', 'salad'] },
  { name: 'Bell Peppers', category: 'Produce', unit: 'pcs', tags: ['vegetable', 'peppers'] },
  { name: 'Mushrooms', category: 'Produce', unit: 'pack', tags: ['vegetable'] },
  { name: 'Zucchini', category: 'Produce', unit: 'pcs', tags: ['vegetable'] },
  { name: 'Green Beans', category: 'Produce', unit: 'lbs', tags: ['vegetable', 'greens'] },
  { name: 'Ginger', category: 'Produce', unit: 'pcs', tags: ['aromatics', 'root'] },
  { name: 'Cilantro', category: 'Produce', unit: 'bunch', tags: ['herb', 'herbs'] },
  { name: 'Basil', category: 'Produce', unit: 'bunch', tags: ['herb', 'herbs'] },
  { name: 'Parsley', category: 'Produce', unit: 'bunch', tags: ['herb', 'herbs'] },

  // Dairy
  { name: 'Whole Milk', category: 'Dairy', unit: 'cartons', tags: ['milk', 'dairy'] },
  { name: 'Skim Milk', category: 'Dairy', unit: 'cartons', tags: ['milk', 'dairy'] },
  { name: 'Almond Milk', category: 'Dairy', unit: 'cartons', tags: ['milk', 'dairy', 'plant milk'] },
  { name: 'Oat Milk', category: 'Dairy', unit: 'cartons', tags: ['milk', 'dairy', 'plant milk'] },
  { name: 'Butter', category: 'Dairy', unit: 'sticks', tags: ['dairy'] },
  { name: 'Eggs', category: 'Dairy', unit: 'pcs', tags: ['eggs', 'breakfast'] },
  { name: 'Greek Yogurt', category: 'Dairy', unit: 'cups', tags: ['yogurt', 'dairy', 'breakfast'] },
  { name: 'Yogurt', category: 'Dairy', unit: 'cups', tags: ['yogurt', 'dairy', 'breakfast'] },
  { name: 'Cheddar', category: 'Dairy', unit: 'blocks', tags: ['cheese', 'dairy'] },
  { name: 'Mozzarella', category: 'Dairy', unit: 'balls', tags: ['cheese', 'dairy'] },
  { name: 'Parmesan', category: 'Dairy', unit: 'wedge', tags: ['cheese', 'dairy'] },
  { name: 'Swiss Cheese', category: 'Dairy', unit: 'pack', tags: ['cheese', 'dairy'] },
  { name: 'Feta', category: 'Dairy', unit: 'pack', tags: ['cheese', 'dairy'] },
  { name: 'Cream Cheese', category: 'Dairy', unit: 'pack', tags: ['cheese', 'dairy', 'spread'] },
  { name: 'Cottage Cheese', category: 'Dairy', unit: 'tubs', tags: ['cheese', 'dairy'] },
  { name: 'Sour Cream', category: 'Dairy', unit: 'tubs', tags: ['dairy'] },
  { name: 'Heavy Cream', category: 'Dairy', unit: 'cartons', tags: ['dairy', 'cream'] },

  // Meat
  { name: 'Chicken Breast', category: 'Meat', unit: 'lbs', tags: ['chicken', 'poultry'] },
  { name: 'Chicken Thighs', category: 'Meat', unit: 'lbs', tags: ['chicken', 'poultry'] },
  { name: 'Ground Beef', category: 'Meat', unit: 'lbs', tags: ['beef', 'red meat'] },
  { name: 'Steak', category: 'Meat', unit: 'lbs', tags: ['beef', 'red meat'] },
  { name: 'Pork Chops', category: 'Meat', unit: 'lbs', tags: ['pork', 'red meat'] },
  { name: 'Bacon', category: 'Meat', unit: 'pack', tags: ['pork', 'breakfast'] },
  { name: 'Sausage', category: 'Meat', unit: 'pack', tags: ['pork', 'breakfast'] },
  { name: 'Ground Turkey', category: 'Meat', unit: 'lbs', tags: ['turkey', 'poultry'] },
  { name: 'Salmon', category: 'Meat', unit: 'lbs', tags: ['fish', 'seafood'] },
  { name: 'Tuna Steak', category: 'Meat', unit: 'lbs', tags: ['fish', 'seafood'] },
  { name: 'Shrimp', category: 'Meat', unit: 'lbs', tags: ['seafood', 'shellfish'] },
  { name: 'Ham', category: 'Meat', unit: 'lbs', tags: ['pork', 'deli'] },
  { name: 'Deli Turkey', category: 'Meat', unit: 'lbs', tags: ['turkey', 'poultry', 'deli'] },

  // Grains
  { name: 'White Rice', category: 'Grains', unit: 'lbs', tags: ['rice', 'grain'] },
  { name: 'Brown Rice', category: 'Grains', unit: 'lbs', tags: ['rice', 'grain'] },
  { name: 'Pasta', category: 'Grains', unit: 'boxes', tags: ['pasta', 'grain'] },
  { name: 'Spaghetti', category: 'Grains', unit: 'boxes', tags: ['pasta', 'grain'] },
  { name: 'Penne', category: 'Grains', unit: 'boxes', tags: ['pasta', 'grain'] },
  { name: 'Bread', category: 'Grains', unit: 'loaves', tags: ['bread', 'bakery'] },
  { name: 'Bagels', category: 'Grains', unit: 'pack', tags: ['bread', 'bakery', 'breakfast'] },
  { name: 'Tortillas', category: 'Grains', unit: 'pack', tags: ['bread', 'wraps'] },
  { name: 'Oats', category: 'Grains', unit: 'containers', tags: ['cereal', 'breakfast', 'oatmeal'] },
  { name: 'Cereal', category: 'Grains', unit: 'boxes', tags: ['cereal', 'breakfast'] },
  { name: 'Flour', category: 'Grains', unit: 'bags', tags: ['baking', 'grain'] },
  { name: 'Quinoa', category: 'Grains', unit: 'bags', tags: ['grain'] },
  { name: 'Couscous', category: 'Grains', unit: 'boxes', tags: ['grain'] },

  // Canned
  { name: 'Black Beans', category: 'Canned', unit: 'cans', tags: ['beans', 'legumes'] },
  { name: 'Kidney Beans', category: 'Canned', unit: 'cans', tags: ['beans', 'legumes'] },
  { name: 'Chickpeas', category: 'Canned', unit: 'cans', tags: ['beans', 'legumes'] },
  { name: 'Diced Tomatoes', category: 'Canned', unit: 'cans', tags: ['tomatoes'] },
  { name: 'Tomato Sauce', category: 'Canned', unit: 'cans', tags: ['tomatoes', 'sauce'] },
  { name: 'Tomato Paste', category: 'Canned', unit: 'cans', tags: ['tomatoes', 'sauce'] },
  { name: 'Canned Corn', category: 'Canned', unit: 'cans', tags: ['vegetable'] },
  { name: 'Canned Tuna', category: 'Canned', unit: 'cans', tags: ['fish', 'seafood'] },
  { name: 'Chicken Broth', category: 'Canned', unit: 'cartons', tags: ['broth', 'stock', 'soup'] },
  { name: 'Coconut Milk', category: 'Canned', unit: 'cans', tags: ['milk', 'sauce'] },
  { name: 'Canned Soup', category: 'Canned', unit: 'cans', tags: ['soup'] },

  // Spices
  { name: 'Salt', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice'] },
  { name: 'Black Pepper', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice'] },
  { name: 'Cumin', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice'] },
  { name: 'Paprika', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice'] },
  { name: 'Cinnamon', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice', 'baking'] },
  { name: 'Garlic Powder', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice'] },
  { name: 'Oregano', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice', 'herb'] },
  { name: 'Chili Powder', category: 'Spices', unit: 'jar', tags: ['seasoning', 'spice'] },
  { name: 'Vanilla Extract', category: 'Spices', unit: 'bottle', tags: ['baking'] },

  // Snacks
  { name: 'Tortilla Chips', category: 'Snacks', unit: 'bags', tags: ['chips', 'snack'] },
  { name: 'Potato Chips', category: 'Snacks', unit: 'bags', tags: ['chips', 'snack'] },
  { name: 'Pretzels', category: 'Snacks', unit: 'bags', tags: ['snack'] },
  { name: 'Popcorn', category: 'Snacks', unit: 'boxes', tags: ['snack'] },
  { name: 'Granola Bars', category: 'Snacks', unit: 'boxes', tags: ['snack', 'bars'] },
  { name: 'Cookies', category: 'Snacks', unit: 'pack', tags: ['snack', 'dessert', 'sweets'] },
  { name: 'Crackers', category: 'Snacks', unit: 'boxes', tags: ['snack'] },
  { name: 'Almonds', category: 'Snacks', unit: 'bags', tags: ['nuts', 'snack'] },
  { name: 'Peanuts', category: 'Snacks', unit: 'bags', tags: ['nuts', 'snack'] },
  { name: 'Trail Mix', category: 'Snacks', unit: 'bags', tags: ['nuts', 'snack'] },
  { name: 'Dark Chocolate', category: 'Snacks', unit: 'bars', tags: ['chocolate', 'dessert', 'sweets'] },

  // Beverages
  { name: 'Coffee Beans', category: 'Beverages', unit: 'bags', tags: ['coffee', 'drink'] },
  { name: 'Ground Coffee', category: 'Beverages', unit: 'bags', tags: ['coffee', 'drink'] },
  { name: 'Tea', category: 'Beverages', unit: 'boxes', tags: ['tea', 'drink'] },
  { name: 'Orange Juice', category: 'Beverages', unit: 'cartons', tags: ['juice', 'citrus', 'drink'] },
  { name: 'Apple Juice', category: 'Beverages', unit: 'cartons', tags: ['juice', 'drink'] },
  { name: 'Sparkling Water', category: 'Beverages', unit: 'cans', tags: ['water', 'drink'] },
  { name: 'Bottled Water', category: 'Beverages', unit: 'bottles', tags: ['water', 'drink'] },
  { name: 'Soda', category: 'Beverages', unit: 'cans', tags: ['soda', 'soft drink', 'drink'] },
  { name: 'Beer', category: 'Beverages', unit: 'pack', tags: ['alcohol', 'drink'] },
  { name: 'Wine', category: 'Beverages', unit: 'bottles', tags: ['alcohol', 'drink'] },

  // Frozen
  { name: 'Frozen Peas', category: 'Frozen', unit: 'bags', tags: ['vegetable', 'frozen'] },
  { name: 'Frozen Corn', category: 'Frozen', unit: 'bags', tags: ['vegetable', 'frozen'] },
  { name: 'Frozen Berries', category: 'Frozen', unit: 'bags', tags: ['fruit', 'berry', 'berries', 'frozen'] },
  { name: 'Ice Cream', category: 'Frozen', unit: 'tubs', tags: ['dessert', 'sweets', 'frozen'] },
  { name: 'Frozen Pizza', category: 'Frozen', unit: 'pcs', tags: ['frozen', 'meal'] },
  { name: 'Frozen Waffles', category: 'Frozen', unit: 'boxes', tags: ['frozen', 'breakfast'] },
  { name: 'Frozen Broccoli', category: 'Frozen', unit: 'bags', tags: ['vegetable', 'greens', 'frozen'] },
  { name: 'Chicken Nuggets', category: 'Frozen', unit: 'bags', tags: ['chicken', 'poultry', 'frozen', 'meal'] },
  { name: 'Frozen Fries', category: 'Frozen', unit: 'bags', tags: ['frozen', 'potato'] },
  { name: 'Frozen Shrimp', category: 'Frozen', unit: 'bags', tags: ['seafood', 'shellfish', 'frozen'] },

  // Other / pantry staples & household
  { name: 'Olive Oil', category: 'Other', unit: 'bottle', tags: ['oil', 'cooking'] },
  { name: 'Vegetable Oil', category: 'Other', unit: 'bottle', tags: ['oil', 'cooking'] },
  { name: 'Coconut Oil', category: 'Other', unit: 'jar', tags: ['oil', 'cooking'] },
  { name: 'Ketchup', category: 'Other', unit: 'bottle', tags: ['condiment', 'sauce'] },
  { name: 'Mustard', category: 'Other', unit: 'bottle', tags: ['condiment', 'sauce'] },
  { name: 'Mayonnaise', category: 'Other', unit: 'jar', tags: ['condiment', 'sauce'] },
  { name: 'Soy Sauce', category: 'Other', unit: 'bottle', tags: ['condiment', 'sauce'] },
  { name: 'Hot Sauce', category: 'Other', unit: 'bottle', tags: ['condiment', 'sauce'] },
  { name: 'Honey', category: 'Other', unit: 'jar', tags: ['sweetener', 'spread'] },
  { name: 'Peanut Butter', category: 'Other', unit: 'jar', tags: ['nuts', 'spread', 'breakfast'] },
  { name: 'Jam', category: 'Other', unit: 'jar', tags: ['spread', 'breakfast', 'sweets'] },
  { name: 'Sugar', category: 'Other', unit: 'bags', tags: ['baking', 'sweetener'] },
  { name: 'Brown Sugar', category: 'Other', unit: 'bags', tags: ['baking', 'sweetener'] },
  { name: 'Maple Syrup', category: 'Other', unit: 'bottle', tags: ['sweetener', 'breakfast'] },
  { name: 'Paper Towels', category: 'Other', unit: 'rolls', tags: ['household', 'cleaning'] },
  { name: 'Dish Soap', category: 'Other', unit: 'bottle', tags: ['household', 'cleaning'] },
  { name: 'Trash Bags', category: 'Other', unit: 'boxes', tags: ['household'] },
  { name: 'Aluminum Foil', category: 'Other', unit: 'rolls', tags: ['household'] },
];

/** Find the catalog entry that best describes an item name (exact, else longest substring match). */
export function findCatalogEntry(name: string): CatalogEntry | undefined {
  const n = name.trim().toLowerCase();
  if (!n) return undefined;
  const exact = CATALOG.find((e) => e.name.toLowerCase() === n);
  if (exact) return exact;
  let best: CatalogEntry | undefined;
  for (const e of CATALOG) {
    const en = e.name.toLowerCase();
    if (n.includes(en) || en.includes(n)) {
      if (!best || e.name.length > best.name.length) best = e;
    }
  }
  return best;
}

/** Autocomplete: rank catalog entries by how well they match the query (name first, then tags). */
export function searchCatalog(query: string, limit = 6): CatalogEntry[] {
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];
  const scored: { e: CatalogEntry; score: number }[] = [];
  for (const e of CATALOG) {
    const en = e.name.toLowerCase();
    let score = -1;
    if (en === q) score = 0;
    else if (en.startsWith(q)) score = 1;
    else if (en.includes(q)) score = 2;
    else if (e.tags.some((t) => t.startsWith(q))) score = 3;
    else if (e.tags.some((t) => t.includes(q))) score = 4;
    if (score >= 0) scored.push({ e, score });
  }
  scored.sort((a, b) => a.score - b.score || a.e.name.localeCompare(b.e.name));
  return scored.slice(0, limit).map((s) => s.e);
}

/**
 * Associative match for search: does an item match the query by its name, category,
 * or the tags of its catalog entry? This is what makes "cheese" match "Parmesan".
 */
export function itemMatchesQuery(name: string, category: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (name.toLowerCase().includes(q)) return true;
  if (category.toLowerCase().includes(q)) return true;
  const entry = findCatalogEntry(name);
  if (entry) {
    if (entry.name.toLowerCase().includes(q)) return true;
    if (entry.tags.some((t) => t.includes(q))) return true;
  }
  return false;
}
