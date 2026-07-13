import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { CatalogEntry, searchCatalog } from '@/data/catalog';
import { CATEGORY_EMOJI } from '@/types';

type Props = {
  query: string;
  onPick: (entry: CatalogEntry) => void;
};

/** Autocomplete suggestions from the food catalog. Renders nothing when there are no matches. */
export function CatalogSuggestions({ query, onPick }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const results = searchCatalog(query, 5);
  if (results.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {results.map((e) => (
        <Pressable
          key={e.name}
          onPress={() => onPick(e)}
          style={[styles.row, { backgroundColor: c.backgroundElement }]}>
          <Text style={styles.emoji}>{CATEGORY_EMOJI[e.category]}</Text>
          <Text style={[styles.name, { color: c.text }]} numberOfLines={1}>
            {e.name}
          </Text>
          <Text style={[styles.meta, { color: c.textSecondary }]}>
            {e.category} · {e.unit}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 12 },
  emoji: { fontSize: 18 },
  name: { flex: 1, fontSize: 15, fontWeight: '600' },
  meta: { fontSize: 12 },
});
