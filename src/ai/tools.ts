import { PantryActions, PantryState } from '@/state/pantry-context';
import { Category, isCategory } from '@/types';

/** A Claude tool definition (Messages API shape). */
export type AnthropicTool = {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
};

/** Tool definitions advertised to Claude. */
export const PANTRY_TOOLS: AnthropicTool[] = [
  {
    name: 'add_stock_item',
    description: 'Add a new food item into stock at a storage location.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        category: { type: 'string', description: 'One of the known categories (e.g. Produce, Dairy, Meat, Grains, Canned, Spices, Snacks, Beverages, Frozen, Other).' },
        quantity: { type: 'number' },
        unit: { type: 'string', description: 'e.g. pcs, cans, lbs, boxes' },
        threshold: { type: 'number', description: 'Low-stock threshold; defaults to 1.' },
        location: { type: 'string', description: 'Name of the storage location, e.g. Pantry, Fridge.' },
      },
      required: ['name', 'quantity', 'unit', 'location'],
    },
  },
  {
    name: 'adjust_stock_quantity',
    description: 'Increase or decrease the quantity of an existing stock item by a delta (use negative to consume).',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        location: { type: 'string' },
        delta: { type: 'number', description: 'Amount to add (positive) or remove (negative).' },
      },
      required: ['name', 'delta'],
    },
  },
  {
    name: 'set_stock_quantity',
    description: 'Set the exact quantity of an existing stock item.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        location: { type: 'string' },
        quantity: { type: 'number' },
      },
      required: ['name', 'quantity'],
    },
  },
  {
    name: 'move_stock_item',
    description: 'Move an item from one storage location to another.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        to_location: { type: 'string' },
        from_location: { type: 'string', description: 'Optional; needed only to disambiguate.' },
      },
      required: ['name', 'to_location'],
    },
  },
  {
    name: 'remove_stock_item',
    description: 'Remove an item from stock entirely.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        location: { type: 'string' },
      },
      required: ['name'],
    },
  },
  {
    name: 'add_location',
    description: 'Create a new storage location.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        emoji: { type: 'string' },
      },
      required: ['name'],
    },
  },
  {
    name: 'remove_location',
    description: 'Delete a storage location and all items stored in it.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'add_to_grocery',
    description: 'Add an item to the grocery shopping list, with the location it should be stored in once purchased.',
    input_schema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        category: { type: 'string' },
        quantity: { type: 'number' },
        unit: { type: 'string' },
        target_location: { type: 'string', description: 'Where it will be stored after purchase.' },
      },
      required: ['name', 'quantity', 'unit', 'target_location'],
    },
  },
  {
    name: 'remove_from_grocery',
    description: 'Remove an item from the grocery list.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
  {
    name: 'mark_grocery_purchased',
    description: 'Mark a grocery item as purchased: it is removed from the list and added into stock at its target location.',
    input_schema: {
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    },
  },
];

function coerceCategory(value: unknown): Category {
  return typeof value === 'string' && isCategory(value) ? value : 'Other';
}

function findLocation(state: PantryState, name: unknown) {
  if (typeof name !== 'string') return undefined;
  const n = name.trim().toLowerCase();
  return state.locations.find((l) => l.name.toLowerCase() === n);
}

function findItem(state: PantryState, name: unknown, location?: unknown) {
  if (typeof name !== 'string') return undefined;
  const n = name.trim().toLowerCase();
  let matches = state.items.filter((it) => it.name.toLowerCase() === n);
  if (typeof location === 'string' && location.trim()) {
    const loc = findLocation(state, location);
    if (loc) matches = matches.filter((it) => it.locationId === loc.id);
  }
  return matches[0];
}

/**
 * Execute a tool call against the live store. Reads use the always-current snapshot
 * so multi-step turns resolve names correctly. Returns a short result string for Claude.
 */
export function executePantryTool(
  name: string,
  input: Record<string, unknown>,
  snapshot: () => PantryState,
  actions: PantryActions,
): string {
  const s = () => snapshot();

  switch (name) {
    case 'add_stock_item': {
      const loc = findLocation(s(), input.location);
      if (!loc) return `Error: no location named "${input.location}". Existing: ${s().locations.map((l) => l.name).join(', ')}.`;
      const item = actions.addItem({
        name: String(input.name),
        category: coerceCategory(input.category),
        quantity: Number(input.quantity) || 0,
        unit: String(input.unit || 'pcs'),
        threshold: Number(input.threshold ?? 1),
        locationId: loc.id,
      });
      return `Added ${item.quantity} ${item.unit} of ${item.name} to ${loc.name}.`;
    }
    case 'adjust_stock_quantity': {
      const item = findItem(s(), input.name, input.location);
      if (!item) return `Error: no stock item named "${input.name}"${input.location ? ` in ${input.location}` : ''}.`;
      actions.adjustQuantity(item.id, Number(input.delta) || 0);
      const updated = s().items.find((i) => i.id === item.id);
      return `${item.name} is now ${updated?.quantity} ${item.unit}.`;
    }
    case 'set_stock_quantity': {
      const item = findItem(s(), input.name, input.location);
      if (!item) return `Error: no stock item named "${input.name}".`;
      actions.updateItem(item.id, { quantity: Math.max(0, Number(input.quantity) || 0) });
      return `${item.name} set to ${Math.max(0, Number(input.quantity) || 0)} ${item.unit}.`;
    }
    case 'move_stock_item': {
      const item = findItem(s(), input.name, input.from_location);
      if (!item) return `Error: no stock item named "${input.name}".`;
      const to = findLocation(s(), input.to_location);
      if (!to) return `Error: no location named "${input.to_location}".`;
      actions.moveItem(item.id, to.id);
      return `Moved ${item.name} to ${to.name}.`;
    }
    case 'remove_stock_item': {
      const item = findItem(s(), input.name, input.location);
      if (!item) return `Error: no stock item named "${input.name}".`;
      actions.removeItem(item.id);
      return `Removed ${item.name} from stock.`;
    }
    case 'add_location': {
      const loc = actions.addLocation(String(input.name), typeof input.emoji === 'string' ? input.emoji : undefined);
      return `Created location ${loc.emoji} ${loc.name}.`;
    }
    case 'remove_location': {
      const loc = findLocation(s(), input.name);
      if (!loc) return `Error: no location named "${input.name}".`;
      actions.removeLocation(loc.id);
      return `Removed location ${loc.name} and its items.`;
    }
    case 'add_to_grocery': {
      const loc = findLocation(s(), input.target_location);
      if (!loc) return `Error: no location named "${input.target_location}".`;
      actions.addGrocery({
        name: String(input.name),
        category: coerceCategory(input.category),
        quantity: Number(input.quantity) || 1,
        unit: String(input.unit || 'pcs'),
        targetLocationId: loc.id,
      });
      return `Added ${input.name} to the grocery list (→ ${loc.name}).`;
    }
    case 'remove_from_grocery': {
      const n = String(input.name).toLowerCase();
      const g = s().grocery.find((x) => x.name.toLowerCase() === n);
      if (!g) return `Error: no grocery item named "${input.name}".`;
      actions.removeGrocery(g.id);
      return `Removed ${g.name} from the grocery list.`;
    }
    case 'mark_grocery_purchased': {
      const n = String(input.name).toLowerCase();
      const g = s().grocery.find((x) => x.name.toLowerCase() === n);
      if (!g) return `Error: no grocery item named "${input.name}".`;
      actions.purchaseGrocery(g.id);
      return `Purchased ${g.name} — added to stock.`;
    }
    default:
      return `Error: unknown tool "${name}".`;
  }
}

/** Render the current pantry as compact text for the system prompt. */
export function describeState(state: PantryState): string {
  const lines: string[] = ['Storage locations and their items:'];
  for (const loc of state.locations) {
    const its = state.items.filter((it) => it.locationId === loc.id);
    lines.push(`\n${loc.emoji} ${loc.name}:`);
    if (its.length === 0) lines.push('  (empty)');
    for (const it of its) {
      const low = it.quantity <= it.threshold ? (it.quantity <= 0 ? ' [OUT]' : ' [LOW]') : '';
      lines.push(`  - ${it.name}: ${it.quantity} ${it.unit} (${it.category}, low at ${it.threshold})${low}`);
    }
  }
  lines.push('\nGrocery list:');
  if (state.grocery.length === 0) lines.push('  (empty)');
  for (const g of state.grocery) {
    const loc = state.locations.find((l) => l.id === g.targetLocationId);
    lines.push(`  - ${g.name}: ${g.quantity} ${g.unit} → ${loc?.name ?? '?'}${g.checked ? ' [checked]' : ''}`);
  }
  return lines.join('\n');
}
