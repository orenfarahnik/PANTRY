import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';

import { Accent, Colors } from '@/constants/theme';

const EMOJI_CHOICES = ['📦', '🥫', '🧊', '❄️', '🚗', '🏠', '🍷', '🧺', '🚪', '🛒'];

type Props = {
  visible: boolean;
  onClose: () => void;
  onAdd: (name: string, emoji: string) => void;
};

export function AddLocationModal({ visible, onClose, onAdd }: Props) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📦');

  const canSave = name.trim().length > 0;

  const save = () => {
    if (!canSave) return;
    onAdd(name.trim(), emoji);
    setName('');
    setEmoji('📦');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: c.background }]}>
          <View style={styles.handle} />
          <Text style={[styles.title, { color: c.text }]}>New Location</Text>

          <Text style={[styles.label, { color: c.textSecondary }]}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Wine Cellar"
            placeholderTextColor={c.textSecondary}
            style={[styles.input, { backgroundColor: c.backgroundElement, color: c.text }]}
            autoFocus
          />

          <Text style={[styles.label, { color: c.textSecondary }]}>Icon</Text>
          <View style={styles.emojiRow}>
            {EMOJI_CHOICES.map((e) => (
              <Pressable
                key={e}
                onPress={() => setEmoji(e)}
                style={[
                  styles.emojiBtn,
                  { backgroundColor: e === emoji ? c.text : c.backgroundElement },
                ]}>
                <Text style={{ fontSize: 22 }}>{e}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={[styles.btn, { backgroundColor: c.backgroundElement }]}>
              <Text style={[styles.btnText, { color: c.text }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={save}
              disabled={!canSave}
              style={[styles.btn, { backgroundColor: Accent.primary, opacity: canSave ? 1 : 0.4 }]}>
              <Text style={[styles.btnText, { color: Accent.primaryOn }]}>Add Location</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#9993', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  input: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  emojiRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 24 },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnText: { fontSize: 16, fontWeight: '700' },
});
