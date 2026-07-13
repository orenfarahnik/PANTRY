import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';

import { CatalogSuggestions } from '@/components/pantry/catalog-suggestions';
import { Accent, Colors } from '@/constants/theme';
import { NewGrocery } from '@/state/pantry-context';
import { CATEGORIES, CATEGORY_EMOJI, Category, Location } from '@/types';

type Props = {
  visible: boolean;
  locations: Location[];
  onClose: () => void;
  onAdd: (item: NewGrocery) => void;
};

export function AddGroceryModal({ visible, locations, onClose, onAdd }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Produce');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [targetLoc, setTargetLoc] = useState<string | null>(null);
  const [picked, setPicked] = useState(false);

  const targetLocationId = targetLoc ?? locations[0]?.id ?? '';
  const canSave = name.trim().length > 0 && targetLocationId.length > 0;

  const reset = () => {
    setName('');
    setCategory('Produce');
    setQuantity('1');
    setUnit('pcs');
    setTargetLoc(null);
    setPicked(false);
  };

  const save = () => {
    if (!canSave) return;
    onAdd({
      name: name.trim(),
      category,
      quantity: Math.max(1, parseInt(quantity, 10) || 1),
      unit: unit.trim() || 'pcs',
      targetLocationId,
    });
    reset();
    onClose();
  };

  const inputStyle = [styles.input, { backgroundColor: c.backgroundElement, color: c.text }];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: c.background }]}>
          <View style={styles.handle} />
          <Text style={[styles.title, { color: c.text }]}>Add to Grocery List</Text>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: c.textSecondary }]}>Name</Text>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                setPicked(false);
              }}
              placeholder="e.g. Avocados"
              placeholderTextColor={c.textSecondary}
              style={inputStyle}
              autoFocus
            />
            {!picked ? (
              <CatalogSuggestions
                query={name}
                onPick={(e) => {
                  setName(e.name);
                  setCategory(e.category);
                  setUnit(e.unit);
                  setPicked(true);
                }}
              />
            ) : null}

            <Text style={[styles.label, { color: c.textSecondary }]}>Category</Text>
            <View style={styles.chips}>
              {CATEGORIES.map((cat) => {
                const selected = cat === category;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    style={[styles.chip, { backgroundColor: selected ? c.text : c.backgroundElement }]}>
                    <Text style={{ color: selected ? c.background : c.text, fontWeight: '600' }}>
                      {CATEGORY_EMOJI[cat]} {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.fieldRow}>
              <View style={styles.field}>
                <Text style={[styles.label, { color: c.textSecondary }]}>Quantity</Text>
                <TextInput value={quantity} onChangeText={setQuantity} keyboardType="number-pad" style={inputStyle} />
              </View>
              <View style={styles.field}>
                <Text style={[styles.label, { color: c.textSecondary }]}>Unit</Text>
                <TextInput
                  value={unit}
                  onChangeText={setUnit}
                  placeholder="pcs"
                  placeholderTextColor={c.textSecondary}
                  style={inputStyle}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: c.textSecondary }]}>Store in (when purchased)</Text>
            <View style={styles.chips}>
              {locations.map((loc) => {
                const selected = loc.id === targetLocationId;
                return (
                  <Pressable
                    key={loc.id}
                    onPress={() => setTargetLoc(loc.id)}
                    style={[styles.chip, { backgroundColor: selected ? c.text : c.backgroundElement }]}>
                    <Text style={{ color: selected ? c.background : c.text, fontWeight: '600' }}>
                      {loc.emoji} {loc.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <Pressable
              onPress={() => {
                reset();
                onClose();
              }}
              style={[styles.btn, { backgroundColor: c.backgroundElement }]}>
              <Text style={[styles.btnText, { color: c.text }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={save}
              disabled={!canSave}
              style={[styles.btn, { backgroundColor: Accent.green, opacity: canSave ? 1 : 0.4 }]}>
              <Text style={[styles.btnText, { color: Accent.greenOn }]}>Add</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    maxHeight: '88%',
  },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#9993', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 20, paddingVertical: 8, paddingHorizontal: 12 },
  fieldRow: { flexDirection: 'row', gap: 10 },
  field: { flex: 1 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnText: { fontSize: 16, fontWeight: '700' },
});
