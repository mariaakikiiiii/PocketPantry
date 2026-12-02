/** List screen (feature 2): sorted items, count in the title, empty state, add button. */
import React, { useLayoutEffect } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenProps } from '../navigation';
import { usePantry } from '../state/PantryContext';
import { RULES, STUDENT_ID, STUDENT_NAME } from '../config/student';
import { sortItems } from '../logic/sort';
import { daysLeft, daysText } from '../logic/dates';
import { getStatus } from '../logic/status';
import { EXTRA_FIELD_LABELS, formatExtraField } from '../logic/extraField';
import { StatusBadge } from '../components/StatusBadge';

export function ListScreen({ navigation }: ScreenProps<'List'>) {
  const { items, loaded } = usePantry();

  // The header title must follow the number of items, e.g. "PocketPantry (6)".
  useLayoutEffect(() => {
    navigation.setOptions({ title: `PocketPantry (${items.length})` });
  }, [navigation, items.length]);

  if (!loaded) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // "today" is taken at render time so statuses are right even the day after.
  const today = new Date();
  const sorted = sortItems(items, RULES.sortOrder, today);

  return (
    <View style={styles.container}>
      {/* Who built this app and which personal rules it follows (read from src/config/student.ts). */}
      <View style={styles.studentBar}>
        <Text style={styles.studentText}>
          {STUDENT_NAME} · {STUDENT_ID}
        </Text>
        <Text style={styles.rulesText}>
          Soon ≤ {RULES.soonThreshold} days · sorted by {RULES.sortOrder === 'expiry' ? 'expiry date' : 'name'} ·{' '}
          {EXTRA_FIELD_LABELS[RULES.extraField].toLowerCase()}
        </Text>
      </View>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={sorted.length === 0 ? styles.center : styles.listContent}
        ListEmptyComponent={<Text style={styles.empty}>Your pantry is empty</Text>}
        renderItem={({ item }) => {
          const days = daysLeft(item.expiry, today);
          return (
            <Pressable
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              onPress={() => navigation.navigate('Detail', { id: item.id })}
              accessibilityRole="button"
            >
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.sub}>
                  {daysText(days)} · {formatExtraField(item, RULES.extraField)}
                </Text>
              </View>
              <StatusBadge status={getStatus(days, RULES.soonThreshold)} />
            </Pressable>
          );
        }}
      />
      <Pressable
        style={styles.addButton}
        onPress={() => navigation.navigate('Form', {})}
        accessibilityRole="button"
        accessibilityLabel="Add item"
      >
        <Text style={styles.addText}>+ Add item</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  studentBar: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#C8E6C9',
  },
  studentText: { fontSize: 14, fontWeight: '700', color: '#1B5E20' },
  rulesText: { fontSize: 12, color: '#2E7D32', marginTop: 2 },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { padding: 12, paddingBottom: 96 },
  empty: { fontSize: 18, color: '#757575' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    elevation: 1,
  },
  rowPressed: { opacity: 0.7 },
  rowMain: { flex: 1 },
  name: { fontSize: 17, fontWeight: '600', color: '#212121' },
  sub: { fontSize: 14, color: '#616161', marginTop: 4 },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 28,
    backgroundColor: '#2E7D32',
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingVertical: 14,
    elevation: 4,
  },
  addText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
