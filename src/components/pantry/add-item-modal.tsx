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
import { NewItem } from '@/state/pantry-context';
import { CATEGORIES, CATEGORY_EMOJI, Category } from '@/types';

export type DraftItem = Omit<NewItem, 'locationId'>;

type Props = {
  visible: boolean;
  locationName: string;
  onClose: () => void;
  onAdd: (item: DraftItem) => void;
};

export function AddItemModal({ visible, locationName, onClose, onAdd }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Produce');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('pcs');
  const [threshold, setThreshold] = useState('1');
  const [picked, setPicked] = useState(false);

  const reset = () => {
    setName('');
    setCategory('Produce');
    setQuantity('1');
    setUnit('pcs');
    setThreshold('1');
    setPicked(false);
  };

  const canSave = name.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;
    onAdd({
      name: name.trim(),
      category,
      quantity: Math.max(0, parseInt(quantity, 10) || 0),
      unit: unit.trim() || 'pcs',
      threshold: Math.max(0, parseInt(threshold, 10) || 0),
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
          <Text style={[styles.title, { color: c.text }]}>Add to {locationName}</Text>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: c.textSecondary }]}>Name</Text>
            <TextInput
              value={name}
              onChangeText={(t) => {
                setName(t);
                setPicked(false);
              }}
              placeholder="e.g. Almond Butter"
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
              <View style={styles.field}>
                <Text style={[styles.label, { color: c.textSecondary }]}>Low at</Text>
                <TextInput value={threshold} onChangeText={setThreshold} keyboardType="number-pad" style={inputStyle} />
              </View>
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
              onPress={handleSave}
              disabled={!canSave}
              style={[styles.btn, { backgroundColor: Accent.primary, opacity: canSave ? 1 : 0.4 }]}>
              <Text style={[styles.btnText, { color: Accent.primaryOn }]}>Add Item</Text>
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
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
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
