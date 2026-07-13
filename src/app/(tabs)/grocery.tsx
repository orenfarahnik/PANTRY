import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddGroceryModal } from '@/components/pantry/add-grocery-modal';
import { Accent, Colors } from '@/constants/theme';
import { usePantry } from '@/state/pantry-context';
import { CATEGORY_EMOJI, PantryItem, isOut } from '@/types';

export default function GroceryScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const { state, loaded, actions } = usePantry();
  const { grocery, locations, items } = state;

  const [adding, setAdding] = useState(false);

  const checkedCount = useMemo(() => grocery.filter((g) => g.checked).length, [grocery]);
  const locName = (id: string) => locations.find((l) => l.id === id);

  // Out/low stock items that aren't already on the grocery list — one-tap restock.
  const restock = useMemo(() => {
    const listed = new Set(grocery.map((g) => g.name.toLowerCase()));
    return items
      .filter((it) => it.quantity <= it.threshold && !listed.has(it.name.toLowerCase()))
      .sort((a, b) => Number(isOut(b)) - Number(isOut(a)));
  }, [items, grocery]);

  const addFromStock = (it: PantryItem) => {
    actions.addGrocery({
      name: it.name,
      category: it.category,
      quantity: Math.max(1, it.threshold),
      unit: it.unit,
      targetLocationId: it.locationId,
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: c.text }]}>Grocery</Text>
          <Text style={[styles.subtitle, { color: c.textSecondary }]}>
            {grocery.length} to buy
            {checkedCount > 0 ? ` · ${checkedCount} checked` : ''}
          </Text>
        </View>
        <Pressable
          onPress={() => locations.length > 0 && setAdding(true)}
          style={[styles.addBtn, { backgroundColor: Accent.green, opacity: locations.length ? 1 : 0.4 }]}
          hitSlop={6}>
          <Text style={styles.addBtnLabel}>＋</Text>
        </Pressable>
      </View>

      <FlatList
        data={grocery}
        keyExtractor={(g) => g.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListHeaderComponent={
          <RestockSection
            restock={restock}
            locName={(id) => locName(id)?.name}
            onAdd={addFromStock}
            onAddAll={() => restock.forEach(addFromStock)}
          />
        }
        renderItem={({ item }) => {
          const loc = locName(item.targetLocationId);
          return (
            <View style={[styles.row, { backgroundColor: c.backgroundElement }]}>
              <Pressable
                onPress={() => actions.toggleGroceryChecked(item.id)}
                style={[
                  styles.check,
                  {
                    backgroundColor: item.checked ? Accent.green : 'transparent',
                    borderColor: item.checked ? Accent.green : c.textSecondary,
                  },
                ]}
                hitSlop={8}>
                {item.checked ? <Text style={styles.checkMark}>✓</Text> : null}
              </Pressable>

              <Text style={styles.emoji}>{CATEGORY_EMOJI[item.category]}</Text>

              <View style={styles.info}>
                <Text
                  style={[
                    styles.name,
                    { color: c.text, textDecorationLine: item.checked ? 'line-through' : 'none', opacity: item.checked ? 0.5 : 1 },
                  ]}
                  numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={[styles.meta, { color: c.textSecondary }]}>
                  {item.quantity} {item.unit} → {loc ? `${loc.emoji} ${loc.name}` : 'unassigned'}
                </Text>
              </View>

              <Pressable onPress={() => actions.removeGrocery(item.id)} hitSlop={8} style={styles.remove}>
                <Text style={{ color: c.textSecondary, fontSize: 20 }}>✕</Text>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          loaded ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🛒</Text>
              <Text style={[styles.emptyText, { color: c.textSecondary }]}>Your grocery list is empty</Text>
              <Text style={[styles.emptySub, { color: c.textSecondary }]}>
                Add items here, then check them off after shopping to move them into your stock.
              </Text>
            </View>
          ) : null
        }
      />

      {checkedCount > 0 ? (
        <View style={[styles.footer, { backgroundColor: c.background, borderTopColor: c.backgroundElement }]}>
          <Pressable
            onPress={() => {
              const n = actions.purchaseAllChecked();
              if (n === 0) return;
            }}
            style={[styles.purchaseBtn, { backgroundColor: Accent.green }]}>
            <Text style={styles.purchaseText}>
              Add {checkedCount} purchased {checkedCount === 1 ? 'item' : 'items'} to stock →
            </Text>
          </Pressable>
        </View>
      ) : null}

      <AddGroceryModal
        visible={adding}
        locations={locations}
        onClose={() => setAdding(false)}
        onAdd={actions.addGrocery}
      />
    </SafeAreaView>
  );
}

function RestockSection({
  restock,
  locName,
  onAdd,
  onAddAll,
}: {
  restock: PantryItem[];
  locName: (id: string) => string | undefined;
  onAdd: (it: PantryItem) => void;
  onAddAll: () => void;
}) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const [expanded, setExpanded] = useState(false);
  if (restock.length === 0) return null;

  return (
    <View style={styles.restockWrap}>
      <View style={[styles.restockHeader, { backgroundColor: c.backgroundElement }]}>
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          style={styles.restockToggle}
          hitSlop={6}>
          <Text style={[styles.restockChevron, { color: c.textSecondary }]}>
            {expanded ? '▾' : '▸'}
          </Text>
          <Text style={[styles.restockTitle, { color: c.text }]}>Restock</Text>
          <View style={[styles.restockCount, { backgroundColor: Accent.lowBg }]}>
            <Text style={styles.restockCountText}>{restock.length}</Text>
          </View>
        </Pressable>
        {restock.length > 1 ? (
          <Pressable onPress={onAddAll} hitSlop={6}>
            <Text style={styles.restockAddAll}>Add all</Text>
          </Pressable>
        ) : null}
      </View>

      {expanded
        ? restock.map((it) => {
            const out = isOut(it);
            return (
              <View key={it.id} style={[styles.restockRow, { backgroundColor: c.backgroundElement }]}>
                <View style={[styles.badge, { backgroundColor: out ? Accent.outBg : Accent.lowBg }]}>
                  <Text style={[styles.badgeText, { color: out ? Accent.outOn : Accent.lowOn }]}>
                    {out ? 'OUT' : 'LOW'}
                  </Text>
                </View>
                <Text style={styles.restockEmoji}>{CATEGORY_EMOJI[it.category]}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.restockName, { color: c.text }]} numberOfLines={1}>
                    {it.name}
                  </Text>
                  <Text style={[styles.restockMeta, { color: c.textSecondary }]}>
                    {it.quantity} {it.unit} · {locName(it.locationId) ?? 'somewhere'}
                  </Text>
                </View>
                <Pressable onPress={() => onAdd(it)} style={[styles.restockAdd, { backgroundColor: Accent.green }]} hitSlop={6}>
                  <Text style={styles.restockAddLabel}>＋</Text>
                </Pressable>
              </View>
            );
          })
        : null}
      <Text style={[styles.restockDivider, { color: c.textSecondary }]}>Shopping list</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  restockWrap: { marginBottom: 8, gap: 8 },
  restockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  restockToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  restockChevron: { fontSize: 14, width: 14 },
  restockTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  restockCount: { borderRadius: 9, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  restockCountText: { color: Accent.lowOn, fontSize: 12, fontWeight: '800' },
  restockAddAll: { fontSize: 14, fontWeight: '700', color: Accent.green },
  restockRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14 },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  restockEmoji: { fontSize: 22 },
  restockName: { fontSize: 15, fontWeight: '600' },
  restockMeta: { fontSize: 12, marginTop: 1 },
  restockAdd: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  restockAddLabel: { color: '#fff', fontSize: 20, fontWeight: '600', lineHeight: 22 },
  restockDivider: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 10, marginBottom: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: { fontSize: 34, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 2 },
  addBtn: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  addBtnLabel: { color: '#fff', fontSize: 28, fontWeight: '500', lineHeight: 30 },
  list: { padding: 20, paddingTop: 14, paddingBottom: 40 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderRadius: 16, gap: 12 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#fff', fontSize: 15, fontWeight: '900' },
  emoji: { fontSize: 24 },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: '600' },
  meta: { fontSize: 13 },
  remove: { padding: 4 },
  empty: { alignItems: 'center', paddingTop: 70, gap: 10 },
  emptyEmoji: { fontSize: 52 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptySub: { fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8, borderTopWidth: 1 },
  purchaseBtn: { borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  purchaseText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
