/** Detail screen (feature 5): all fields, Edit, and Delete with a confirmation dialog. */
import React, { useLayoutEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenProps } from '../navigation';
import { usePantry } from '../state/PantryContext';
import { RULES } from '../config/student';
import { daysLeft, daysText, formatDate } from '../logic/dates';
import { getStatus } from '../logic/status';
import { EXTRA_FIELD_LABELS, formatExtraField } from '../logic/extraField';
import { StatusBadge } from '../components/StatusBadge';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {typeof children === 'string' ? <Text style={styles.value}>{children}</Text> : children}
    </View>
  );
}

export function DetailScreen({ navigation, route }: ScreenProps<'Detail'>) {
  const { getItem, deleteItem } = usePantry();
  const item = getItem(route.params.id);

  useLayoutEffect(() => {
    navigation.setOptions({ title: item?.name ?? 'Item' });
  }, [navigation, item?.name]);

  // The item can disappear (just deleted); show a short message instead of crashing.
  if (!item) {
    return (
      <View style={styles.missing}>
        <Text>This item no longer exists.</Text>
      </View>
    );
  }

  const days = daysLeft(item.expiry);

  const confirmDelete = () => {
    // Title is exactly "Delete <name>?"; only the Delete button removes the item.
    Alert.alert(`Delete ${item.name}?`, 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteItem(item.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Field label="Name">{item.name}</Field>
      <Field label="Status">
        <StatusBadge status={getStatus(days, RULES.soonThreshold)} />
      </Field>
      <Field label="Expiry date">{`${formatDate(item.expiry)} (${daysText(days)})`}</Field>
      <Field label={EXTRA_FIELD_LABELS[RULES.extraField]}>{formatExtraField(item, RULES.extraField)}</Field>
      <Field label="Barcode">{item.barcode ?? '-'}</Field>

      <View style={styles.buttons}>
        <Pressable
          style={[styles.button, styles.edit]}
          onPress={() => navigation.navigate('Form', { id: item.id })}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>Edit</Text>
        </Pressable>
        <Pressable style={[styles.button, styles.delete]} onPress={confirmDelete} accessibilityRole="button">
          <Text style={styles.buttonText}>Delete</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  field: { marginBottom: 18 },
  label: { fontSize: 13, color: '#757575', textTransform: 'uppercase', marginBottom: 4 },
  value: { fontSize: 18, color: '#212121' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 12 },
  button: { flex: 1, borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  edit: { backgroundColor: '#1565C0' },
  delete: { backgroundColor: '#D32F2F' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
