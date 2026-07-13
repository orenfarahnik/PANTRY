import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';

import { Accent, Colors } from '@/constants/theme';
import { CATEGORY_EMOJI, PantryItem, isLow, isOut } from '@/types';

type Props = {
  item: PantryItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onOpenActions: () => void;
};

export function PantryItemRow({ item, onIncrement, onDecrement, onOpenActions }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const low = isLow(item);
  const out = isOut(item);

  return (
    <View style={[styles.row, { backgroundColor: c.backgroundElement }]}>
      <Pressable style={styles.left} onPress={onOpenActions} hitSlop={4}>
        <Text style={styles.emoji}>{CATEGORY_EMOJI[item.category]}</Text>
        <View style={styles.info}>
          <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: c.textSecondary }]}>{item.category}</Text>
            {out ? (
              <View style={[styles.badge, styles.badgeOut]}>
                <Text style={[styles.badgeText, { color: Accent.outOn }]}>OUT</Text>
              </View>
            ) : low ? (
              <View style={[styles.badge, styles.badgeLow]}>
                <Text style={[styles.badgeText, { color: Accent.lowOn }]}>LOW</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>

      <View style={styles.stepper}>
        <Pressable
          onPress={onDecrement}
          style={[styles.stepBtn, { backgroundColor: c.background }]}
          hitSlop={8}>
          <Text style={[styles.stepLabel, { color: c.text }]}>–</Text>
        </Pressable>
        <View style={styles.qtyBox}>
          <Text style={[styles.qty, { color: out ? Accent.danger : c.text }]}>{item.quantity}</Text>
          <Text style={[styles.unit, { color: c.textSecondary }]}>{item.unit}</Text>
        </View>
        <Pressable
          onPress={onIncrement}
          style={[styles.stepBtn, { backgroundColor: c.background }]}
          hitSlop={8}>
          <Text style={[styles.stepLabel, { color: c.text }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    gap: 8,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  emoji: { fontSize: 26 },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { fontSize: 13 },
  badge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  badgeLow: { backgroundColor: Accent.lowBg },
  badgeOut: { backgroundColor: Accent.outBg },
  badgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { fontSize: 20, fontWeight: '600', lineHeight: 22 },
  qtyBox: { minWidth: 44, alignItems: 'center' },
  qty: { fontSize: 18, fontWeight: '700' },
  unit: { fontSize: 11 },
});
