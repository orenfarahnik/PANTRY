import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChatMessage, runAssistant } from '@/ai/assistant';
import { Accent, Colors } from '@/constants/theme';
import { usePantry } from '@/state/pantry-context';

const KEY_STORAGE = 'pantry.anthropic.key';

const SUGGESTIONS = [
  'What am I low on?',
  'We finished the milk and used 3 eggs',
  'Add taco ingredients to my grocery list',
  'Move the ice cream to the garage freezer',
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function AssistantScreen() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const { actions, snapshot } = usePantry();

  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyLoaded, setKeyLoaded] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY_STORAGE).then((k) => {
      setApiKey(k);
      setKeyLoaded(true);
    });
  }, []);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    if (!apiKey) {
      setShowSettings(true);
      return;
    }
    const userMsg: ChatMessage = { id: makeId(), role: 'user', text: trimmed };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setBusy(true);
    try {
      const reply = await runAssistant(apiKey, history, snapshot, actions);
      setMessages((prev) => [...prev, { id: makeId(), role: 'assistant', text: reply }]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          text: `⚠️ Something went wrong: ${msg}\n\nCheck that your API key is valid (tap the ⚙️ gear).`,
        },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    }
  };

  const empty = messages.length === 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: c.text }]}>Assistant</Text>
          <Text style={[styles.subtitle, { color: c.textSecondary }]}>
            {apiKey ? 'Talk to your pantry' : 'Add an API key to begin'}
          </Text>
        </View>
        {messages.length > 0 ? (
          <Pressable onPress={() => setMessages([])} hitSlop={6} style={styles.headerBtn}>
            <Text style={{ fontSize: 20 }}>🗑️</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={() => setShowSettings(true)} hitSlop={6} style={styles.headerBtn}>
          <Text style={{ fontSize: 20 }}>⚙️</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            keyLoaded ? (
              <View style={styles.intro}>
                <Text style={styles.introEmoji}>✨</Text>
                <Text style={[styles.introTitle, { color: c.text }]}>Manage your stock by chatting</Text>
                <Text style={[styles.introText, { color: c.textSecondary }]}>
                  Tell me what you used, bought, or need — I&apos;ll update your stock, locations, and
                  grocery list automatically.
                </Text>
                <View style={styles.suggestWrap}>
                  {SUGGESTIONS.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => send(s)}
                      style={[styles.suggest, { backgroundColor: c.backgroundElement }]}>
                      <Text style={{ color: c.text }}>{s}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null
          }
          renderItem={({ item }) => {
            const mine = item.role === 'user';
            return (
              <View style={[styles.bubbleRow, { justifyContent: mine ? 'flex-end' : 'flex-start' }]}>
                <View
                  style={[
                    styles.bubble,
                    mine
                      ? { backgroundColor: Accent.blue, borderBottomRightRadius: 4 }
                      : { backgroundColor: c.backgroundElement, borderBottomLeftRadius: 4 },
                  ]}>
                  <Text style={{ color: mine ? '#fff' : c.text, fontSize: 15, lineHeight: 21 }}>
                    {item.text}
                  </Text>
                </View>
              </View>
            );
          }}
          ListFooterComponent={
            busy ? (
              <View style={[styles.bubbleRow, { justifyContent: 'flex-start' }]}>
                <View style={[styles.bubble, { backgroundColor: c.backgroundElement }]}>
                  <ActivityIndicator color={c.textSecondary} />
                </View>
              </View>
            ) : null
          }
        />

        <View style={[styles.inputBar, { backgroundColor: c.background, borderTopColor: c.backgroundElement }]}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={apiKey ? 'Message your pantry…' : 'Add an API key first (⚙️)'}
            placeholderTextColor={c.textSecondary}
            style={[styles.input, { backgroundColor: c.backgroundElement, color: c.text }]}
            multiline
            editable={!busy}
            onSubmitEditing={() => send(input)}
          />
          <Pressable
            onPress={() => send(input)}
            disabled={busy || input.trim().length === 0}
            style={[
              styles.sendBtn,
              { backgroundColor: Accent.blue, opacity: busy || input.trim().length === 0 ? 0.4 : 1 },
            ]}>
            <Text style={styles.sendLabel}>↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <ApiKeyModal
        visible={showSettings}
        currentKey={apiKey}
        onClose={() => setShowSettings(false)}
        onSave={async (k) => {
          const v = k.trim();
          if (v) {
            await AsyncStorage.setItem(KEY_STORAGE, v);
            setApiKey(v);
          } else {
            await AsyncStorage.removeItem(KEY_STORAGE);
            setApiKey(null);
          }
          setShowSettings(false);
        }}
      />
    </SafeAreaView>
  );
}

function ApiKeyModal({
  visible,
  currentKey,
  onClose,
  onSave,
}: {
  visible: boolean;
  currentKey: string | null;
  onClose: () => void;
  onSave: (key: string) => void;
}) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const c = Colors[scheme];
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (visible) setDraft(currentKey ?? '');
  }, [visible, currentKey]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: c.background }]}>
          <View style={styles.handle} />
          <Text style={[styles.sheetTitle, { color: c.text }]}>Anthropic API Key</Text>
          <Text style={[styles.sheetBody, { color: c.textSecondary }]}>
            The assistant talks to Claude using your own Anthropic API key. Get one at
            console.anthropic.com. It&apos;s stored only on this device.
          </Text>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="sk-ant-…"
            placeholderTextColor={c.textSecondary}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
            style={[styles.input, { backgroundColor: c.backgroundElement, color: c.text, marginTop: 14 }]}
          />
          <View style={styles.sheetActions}>
            <Pressable onPress={onClose} style={[styles.btn, { backgroundColor: c.backgroundElement }]}>
              <Text style={[styles.btnText, { color: c.text }]}>Cancel</Text>
            </Pressable>
            <Pressable onPress={() => onSave(draft)} style={[styles.btn, { backgroundColor: Accent.blue }]}>
              <Text style={[styles.btnText, { color: '#fff' }]}>Save</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 8 },
  title: { fontSize: 34, fontWeight: '800' },
  subtitle: { fontSize: 14, marginTop: 2 },
  headerBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, paddingBottom: 8, flexGrow: 1 },
  intro: { alignItems: 'center', paddingTop: 40, paddingHorizontal: 12 },
  introEmoji: { fontSize: 48 },
  introTitle: { fontSize: 20, fontWeight: '800', marginTop: 12, textAlign: 'center' },
  introText: { fontSize: 15, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  suggestWrap: { marginTop: 22, gap: 10, alignSelf: 'stretch' },
  suggest: { borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16 },
  bubbleRow: { flexDirection: 'row', marginVertical: 4 },
  bubble: { maxWidth: '84%', borderRadius: 18, paddingVertical: 10, paddingHorizontal: 14 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1 },
  input: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, maxHeight: 120 },
  sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  sendLabel: { color: '#fff', fontSize: 22, fontWeight: '800' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32 },
  handle: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#9993', marginBottom: 12 },
  sheetTitle: { fontSize: 22, fontWeight: '800' },
  sheetBody: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  sheetActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btn: { flex: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  btnText: { fontSize: 16, fontWeight: '700' },
});
