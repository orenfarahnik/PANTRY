import { Modal, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';

import { Accent, Colors } from '@/constants/theme';
import { Location, PantryItem } from '@/types';

type Props = {
  item: PantryItem | null;
  locations: Location[];
  onClose: () => void;
  onMove: (toLocationId: string) => void;
  onDelete: () => void;
};

export function MoveItemModal({ item, locations, onClose, onMove, onDelete }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];

  return (
    <Modal visible={item !== null} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: c.background }]} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={[styles.title, { color: c.text }]} numberOfLines={1}>
            {item?.name}
          </Text>
          <Text style={[styles.subtitle, { color: c.textSecondary }]}>Move to a location</Text>

          {locations.map((loc) => {
            const here = loc.id === item?.locationId;
            return (
              <Pressable
                key={loc.id}
                disabled={here}
                onPress={() => onMove(loc.id)}
                style={[styles.locRow, { backgroundColor: c.backgroundElement, opacity: here ? 0.45 : 1 }]}>
                <Text style={styles.locEmoji}>{loc.emoji}</Text>
                <Text style={[styles.locName, { color: c.text }]}>{loc.name}</Text>
                {here ? <Text style={[styles.current, { color: c.textSecondary }]}>current</Text> : null}
              </Pressable>
            );
          })}

          <Pressable onPress={onDelete} style={[styles.deleteBtn, { borderColor: Accent.danger }]}>
            <Text style={styles.deleteText}>Delete Item</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#9993', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 2, marginBottom: 14 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14, marginBottom: 8 },
  locEmoji: { fontSize: 22 },
  locName: { fontSize: 16, fontWeight: '600', flex: 1 },
  current: { fontSize: 12, fontWeight: '600' },
  deleteBtn: { marginTop: 8, borderWidth: 1.5, borderRadius: 14, paddingVertical: 13, alignItems: 'center' },
  deleteText: { color: Accent.danger, fontSize: 16, fontWeight: '700' },
});
