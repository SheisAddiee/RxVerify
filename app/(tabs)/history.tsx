import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, text } from '@/components/ui';
import { colors, MAX_CONTENT_WIDTH, radius } from '@/constants/theme';
import { confirm } from '@/lib/confirm';
import { clearHistory, getHistory, type CheckRecord } from '@/lib/storage';

const dateFormat = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function HistoryRow({ item }: { item: CheckRecord }) {
  const listed = item.outcome === 'listed';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.nrn}, ${listed ? 'listed' : 'not listed'}. Check again`}
      onPress={() => router.push({ pathname: '/result', params: { nrn: item.nrn } })}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={styles.rowMain}>
        <Text style={styles.nrn}>{item.nrn}</Text>
        <Text style={text.muted}>{dateFormat.format(item.checkedAt)}</Text>
      </View>
      <View style={[styles.badge, { backgroundColor: listed ? colors.okTint : colors.dangerTint }]}>
        <Text style={[styles.badgeText, { color: listed ? colors.ok : colors.danger }]}>
          {listed ? 'Listed' : 'Not listed'}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HistoryScreen() {
  const [history, setHistory] = useState<CheckRecord[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getHistory().then((data) => {
        if (active) setHistory(data);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const onClear = async () => {
    const ok = await confirm(
      'Clear history?',
      'This removes every saved check from this device. It can’t be undone.',
      'Clear',
    );
    if (!ok) return;
    await clearHistory();
    setHistory([]);
  };

  if (history === null) return <View style={styles.container} />;

  if (history.length === 0) {
    return (
      <View style={[styles.container, styles.empty]}>
        <FontAwesome name="history" size={48} color={colors.border} />
        <Text style={text.h2}>No checks yet</Text>
        <Text style={[text.muted, styles.emptyText]}>
          Checks you record after looking a number up will appear here.
        </Text>
        <View style={styles.emptyButton}>
          <Button label="Check a medicine" onPress={() => router.push('/check')} />
        </View>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={history}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <HistoryRow item={item} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={text.muted}>
            {history.length} {history.length === 1 ? 'check' : 'checks'} saved on this device
          </Text>
          <Pressable accessibilityRole="button" onPress={onClear} hitSlop={8}>
            <Text style={styles.clear}>Clear</Text>
          </Pressable>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 20, width: '100%', maxWidth: MAX_CONTENT_WIDTH, alignSelf: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  clear: { color: colors.danger, fontSize: 15, fontWeight: '600' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  rowPressed: { opacity: 0.8 },
  rowMain: { flex: 1, gap: 2 },
  nrn: { fontSize: 18, fontWeight: '700', color: colors.ink, fontVariant: ['tabular-nums'] },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 13, fontWeight: '700' },
  separator: { height: 10 },
  empty: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  emptyText: { textAlign: 'center', maxWidth: 320 },
  emptyButton: { marginTop: 12, width: '100%', maxWidth: 320 },
});
