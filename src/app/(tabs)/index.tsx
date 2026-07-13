import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddItemModal, DraftItem } from '@/components/pantry/add-item-modal';
import { AddLocationModal } from '@/components/pantry/add-location-modal';
import { MoveItemModal } from '@/components/pantry/move-item-modal';
import { PantryItemRow } from '@/components/pantry/pantry-item-row';
import { Accent, Colors } from '@/constants/theme';
import { itemMatchesQuery } from '@/data/catalog';
import { usePantry } from '@/state/pantry-context';
import { Location, PantryItem, isLow } from '@/types';

export default function StockScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const { state, loaded, actions } = usePantry();
  const { locations, items } = state;

  const [openLocId, setOpenLocId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [addingLocation, setAddingLocation] = useState(false);
  const [movingItem, setMovingItem] = useState<PantryItem | null>(null);

  // Resolve the currently opened location; fall back to the overview if it's gone.
  const openLoc = locations.find((l) => l.id === openLocId) ?? null;

  if (openLoc) {
    return (
      <LocationDetail
        location={openLoc}
        onBack={() => setOpenLocId(null)}
        onAddItem={() => setAdding(true)}
        onOpenItemActions={setMovingItem}
        adding={adding}
        setAdding={setAdding}
        movingItem={movingItem}
        setMovingItem={setMovingItem}
      />
    );
  }

  const totalItems = items.length;
  const totalLow = items.filter(isLow).length;

  const confirmRemoveLocation = (loc: Location) => {
    Alert.alert(`Remove ${loc.name}?`, 'This deletes the location and every item stored in it.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => actions.removeLocation(loc.id) },
    ]);
  };

  // Filter the location cards by query: a place matches if its own name matches,
  // or if it contains a food whose name matches (we surface which foods matched).
  const q = query.trim().toLowerCase();
  const rows = locations
    .map((loc) => {
      const locItems = items.filter((it) => it.locationId === loc.id);
      const matched = q ? locItems.filter((it) => itemMatchesQuery(it.name, it.category, q)) : [];
      const nameMatch = loc.name.toLowerCase().includes(q);
      return { loc, locItems, low: locItems.filter(isLow).length, matched, nameMatch };
    })
    .filter((r) => !q || r.nameMatch || r.matched.length > 0);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: c.text }]}>Stock</Text>
          <Text style={[styles.subtitle, { color: c.textSecondary }]}>
            {locations.length} {locations.length === 1 ? 'place' : 'places'} · {totalItems} items
            {totalLow > 0 ? ` · ${totalLow} low` : ''}
          </Text>
        </View>
        <Pressable
          onPress={() => setAddingLocation(true)}
          style={[styles.addBtn, { backgroundColor: c.backgroundElement }]}
          hitSlop={6}>
          <Text style={[styles.addBtnLabel, { color: c.text }]}>＋</Text>
        </Pressable>
      </View>

      <View style={[styles.searchWrap, { backgroundColor: c.backgroundElement }]}>
        <Text style={{ color: c.textSecondary }}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search a food or a place"
          placeholderTextColor={c.textSecondary}
          style={[styles.search, { color: c.text }]}
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
          returnKeyType="search"
        />
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.loc.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        renderItem={({ item: row }) => {
          const { loc, locItems, low, matched } = row;
          const matchNames = [...new Set(matched.map((m) => m.name))];
          const showMatch = q.length > 0 && matchNames.length > 0;
          const matchLabel =
            matchNames.slice(0, 3).join(', ') + (matchNames.length > 3 ? '…' : '');
          return (
            <Pressable
              onPress={() => setOpenLocId(loc.id)}
              onLongPress={() => confirmRemoveLocation(loc)}
              style={[styles.card, { backgroundColor: c.backgroundElement }]}>
              <Text style={styles.cardEmoji}>{loc.emoji}</Text>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, { color: c.text }]} numberOfLines={1}>
                  {loc.name}
                </Text>
                {showMatch ? (
                  <Text style={[styles.cardMatch, { color: Accent.green }]} numberOfLines={1}>
                    has {matchLabel}
                  </Text>
                ) : low > 0 ? (
                  <Text style={styles.cardLow}>⚠️ {low} low</Text>
                ) : (
                  <Text style={[styles.cardSub, { color: c.textSecondary }]}>fully stocked</Text>
                )}
              </View>
              <View style={styles.cardRight}>
                <Text style={[styles.count, { color: c.text }]}>{locItems.length}</Text>
                <Text style={[styles.countLabel, { color: c.textSecondary }]}>
                  {locItems.length === 1 ? 'food' : 'foods'}
                </Text>
              </View>
              <Text style={[styles.chevron, { color: c.textSecondary }]}>›</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          loaded ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>{q ? '🔍' : '🏠'}</Text>
              <Text style={[styles.emptyText, { color: c.textSecondary }]}>
                {q
                  ? `No place has "${query.trim()}"`
                  : 'Add a place where you store food to get started'}
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          q ? null : (
            <Pressable
              onPress={() => setAddingLocation(true)}
              style={[styles.addCard, { borderColor: c.backgroundElement }]}>
              <Text style={[styles.addCardText, { color: c.textSecondary }]}>＋ Add a place</Text>
            </Pressable>
          )
        }
      />

      <AddLocationModal
        visible={addingLocation}
        onClose={() => setAddingLocation(false)}
        onAdd={(name, emoji) => {
          const loc = actions.addLocation(name, emoji);
          setOpenLocId(loc.id);
        }}
      />
    </SafeAreaView>
  );
}

function LocationDetail({
  location,
  onBack,
  onAddItem,
  onOpenItemActions,
  adding,
  setAdding,
  movingItem,
  setMovingItem,
}: {
  location: Location;
  onBack: () => void;
  onAddItem: () => void;
  onOpenItemActions: (item: PantryItem) => void;
  adding: boolean;
  setAdding: (v: boolean) => void;
  movingItem: PantryItem | null;
  setMovingItem: (item: PantryItem | null) => void;
}) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const { state, actions } = usePantry();
  const { locations, items } = state;
  const [query, setQuery] = useState('');

  const locItems = useMemo(
    () => items.filter((it) => it.locationId === location.id),
    [items, location.id],
  );
  const lowCount = locItems.filter(isLow).length;

  const q = query.trim().toLowerCase();
  const visibleItems = q ? locItems.filter((it) => itemMatchesQuery(it.name, it.category, q)) : locItems;

  const handleAdd = (draft: DraftItem) => {
    actions.addItem({ ...draft, locationId: location.id });
  };

  // When a stepper drops an item to (or below) its low threshold, offer to restock it.
  const handleDecrement = (item: PantryItem) => {
    const newQty = Math.max(0, item.quantity - 1);
    const ranOut = newQty <= 0;
    const justWentLow = item.quantity > item.threshold && newQty <= item.threshold;
    actions.adjustQuantity(item.id, -1);
    if (!ranOut && !justWentLow) return;
    const alreadyListed = state.grocery.some(
      (g) => g.name.toLowerCase() === item.name.toLowerCase(),
    );
    if (alreadyListed) return;

    const title = ranOut ? `Out of ${item.name}` : `Running low on ${item.name}`;
    const body = ranOut
      ? 'Add it to your grocery list?'
      : `Only ${newQty} ${item.unit} left. Add it to your grocery list?`;
    Alert.alert(title, body, [
      { text: 'Not now', style: 'cancel' },
      {
        text: 'Add to list',
        onPress: () =>
          actions.addGrocery({
            name: item.name,
            category: item.category,
            quantity: Math.max(1, item.threshold),
            unit: item.unit,
            targetLocationId: item.locationId,
          }),
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.detailHeader}>
        <Pressable onPress={onBack} hitSlop={10} style={styles.backBtn}>
          <Text style={[styles.backChevron, { color: c.text }]}>‹</Text>
          <Text style={[styles.backText, { color: c.text }]}>Stock</Text>
        </Pressable>
        <Pressable
          onPress={onAddItem}
          style={[styles.addBtn, { backgroundColor: Accent.primary }]}
          hitSlop={6}>
          <Text style={styles.addBtnLabelWhite}>＋</Text>
        </Pressable>
      </View>

      <View style={styles.detailTitleRow}>
        <Text style={styles.detailEmoji}>{location.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: c.text }]}>{location.name}</Text>
          <Text style={[styles.subtitle, { color: c.textSecondary }]}>
            {locItems.length} items{lowCount > 0 ? ` · ${lowCount} low` : ''}
          </Text>
        </View>
      </View>

      {locItems.length > 0 ? (
        <View style={[styles.searchWrap, { backgroundColor: c.backgroundElement }]}>
          <Text style={{ color: c.textSecondary }}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={`Search in ${location.name}`}
            placeholderTextColor={c.textSecondary}
            style={[styles.search, { color: c.text }]}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
            returnKeyType="search"
          />
        </View>
      ) : null}

      <FlatList
        data={visibleItems}
        keyExtractor={(it) => it.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <PantryItemRow
            item={item}
            onIncrement={() => actions.adjustQuantity(item.id, 1)}
            onDecrement={() => handleDecrement(item)}
            onOpenActions={() => onOpenItemActions(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>{q ? '🔍' : '🧺'}</Text>
            <Text style={[styles.emptyText, { color: c.textSecondary }]}>
              {q ? `No items match "${query.trim()}"` : `Nothing in ${location.name} yet`}
            </Text>
          </View>
        }
        ListFooterComponent={
          !q && locItems.length > 0 ? (
            <Text style={[styles.hint, { color: c.textSecondary }]}>
              Tap an item to move or delete it
            </Text>
          ) : null
        }
      />

      <AddItemModal
        visible={adding}
        locationName={location.name}
        onClose={() => setAdding(false)}
        onAdd={handleAdd}
      />
      <MoveItemModal
        item={movingItem}
        locations={locations}
        onClose={() => setMovingItem(null)}
        onMove={(toLoc) => {
          if (movingItem) actions.moveItem(movingItem.id, toLoc);
          setMovingItem(null);
        }}
        onDelete={() => {
          if (movingItem) actions.removeItem(movingItem.id);
          setMovingItem(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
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
  addBtnLabel: { fontSize: 26, fontWeight: '500', lineHeight: 28 },
  addBtnLabelWhite: { color: '#fff', fontSize: 28, fontWeight: '500', lineHeight: 30 },
  list: { padding: 20, paddingTop: 8, paddingBottom: 40 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  search: { flex: 1, paddingVertical: 11, fontSize: 16 },

  // Location cards (overview)
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 16,
  },
  cardEmoji: { fontSize: 38 },
  cardInfo: { flex: 1, gap: 3 },
  cardName: { fontSize: 21, fontWeight: '700' },
  cardSub: { fontSize: 13 },
  cardLow: { fontSize: 13, color: Accent.lowText, fontWeight: '600' },
  cardMatch: { fontSize: 13, fontWeight: '600' },
  cardRight: { alignItems: 'flex-end' },
  count: { fontSize: 30, fontWeight: '800', lineHeight: 32 },
  countLabel: { fontSize: 12 },
  chevron: { fontSize: 30, fontWeight: '300', marginLeft: 2 },
  addCard: {
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: 20,
    alignItems: 'center',
  },
  addCardText: { fontSize: 16, fontWeight: '700' },

  // Detail view
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 6,
  },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backChevron: { fontSize: 30, fontWeight: '400', marginRight: 2, lineHeight: 32 },
  backText: { fontSize: 17, fontWeight: '600' },
  detailTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingBottom: 10, paddingTop: 4 },
  detailEmoji: { fontSize: 40 },

  empty: { alignItems: 'center', paddingTop: 70, gap: 12 },
  emptyEmoji: { fontSize: 52 },
  emptyText: { fontSize: 16, textAlign: 'center', paddingHorizontal: 40 },
  hint: { textAlign: 'center', fontSize: 13, marginTop: 18, paddingHorizontal: 20 },
});
