/**
 * Add / Edit screen (feature 3) with the barcode lookup (feature 4).
 * route.params.id missing -> add a new item; present -> edit that item.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { ScreenProps } from '../navigation';
import { usePantry } from '../state/PantryContext';
import { RULES } from '../config/student';
import { ItemDraft, STORAGE_LOCATIONS, UNITS } from '../types';
import { daysText, daysLeft, formatDate, fromDateKey, toDateKey } from '../logic/dates';
import { draftToFields, FormErrors, isValid, itemToDraft, NAME_MAX_LENGTH, validateDraft } from '../logic/validation';
import { CURRENCY } from '../logic/extraField';
import { lookupBarcode, NO_CONNECTION_MESSAGE, NOT_FOUND_MESSAGE } from '../services/barcode';
import { ChoiceChips } from '../components/ChoiceChips';

function ErrorText({ message }: { message?: string }) {
  return message ? <Text style={styles.error}>{message}</Text> : null;
}

export function FormScreen({ navigation, route }: ScreenProps<'Form'>) {
  const { getItem, addItem, updateItem } = usePantry();
  const editingId = route.params?.id;
  const existing = editingId ? getItem(editingId) : undefined;
  const isAdding = !existing;

  const [draft, setDraft] = useState<ItemDraft>(() => itemToDraft(existing));
  // Errors are shown only after the first Save press, then they update live while typing.
  const [submitted, setSubmitted] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [showIosPicker, setShowIosPicker] = useState(false);

  // Avoid "setState on unmounted component" if the user leaves during a lookup.
  const mounted = useRef(true);
  useEffect(() => () => void (mounted.current = false), []);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isAdding ? 'Add item' : 'Edit item' });
  }, [navigation, isAdding]);

  const kind = RULES.extraField;
  const errors: FormErrors = submitted ? validateDraft(draft, kind, isAdding) : {};

  const update = <K extends keyof ItemDraft>(key: K, value: ItemDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  // ---------- date picker ----------
  const pickerValue = draft.expiry ? fromDateKey(draft.expiry) : new Date();
  // When adding, past days are greyed out in the picker. When editing there is no limit,
  // because an item already in the pantry may have expired and must still be editable.
  const minimumDate = isAdding ? new Date() : undefined;

  const openDatePicker = () => {
    if (Platform.OS === 'android') {
      // Android shows the native calendar dialog; the picked date comes back here.
      DateTimePickerAndroid.open({
        value: pickerValue,
        mode: 'date',
        minimumDate,
        onValueChange: (_event, date) => update('expiry', toDateKey(date)),
      });
    } else {
      setShowIosPicker((v) => !v);
    }
  };

  // ---------- barcode lookup ----------
  const onLookup = async () => {
    const code = draft.barcode.trim();
    if (!code) {
      setLookupMessage({ text: 'Enter a barcode first', ok: false });
      return;
    }
    setLookupLoading(true); // shows the spinner and disables the button
    setLookupMessage(null);
    const result = await lookupBarcode(code);
    if (!mounted.current) return;
    setLookupLoading(false);
    if (result.kind === 'found') {
      update('name', result.name);
      setLookupMessage({ text: `Found: ${result.name}`, ok: true });
    } else if (result.kind === 'notFound') {
      setLookupMessage({ text: NOT_FOUND_MESSAGE, ok: false });
    } else {
      setLookupMessage({ text: NO_CONNECTION_MESSAGE, ok: false });
    }
  };

  // ---------- save ----------
  const onSave = () => {
    setSubmitted(true);
    const currentErrors = validateDraft(draft, kind, isAdding);
    if (!isValid(currentErrors)) return; // nothing is saved while the form is invalid
    const fields = draftToFields(draft, kind);
    if (existing) updateItem(existing.id, fields);
    else addItem(fields);
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Barcode (optional) */}
        <Text style={styles.label}>Barcode (optional)</Text>
        <View style={styles.barcodeRow}>
          <TextInput
            style={[styles.input, styles.flex]}
            value={draft.barcode}
            onChangeText={(t) => update('barcode', t)}
            placeholder="e.g. 3017624010701"
            keyboardType="number-pad"
          />
          <Pressable
            style={[styles.lookupButton, lookupLoading && styles.disabled]}
            onPress={onLookup}
            disabled={lookupLoading}
            accessibilityRole="button"
            accessibilityState={{ disabled: lookupLoading }}
          >
            {lookupLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Look up</Text>}
          </Pressable>
        </View>
        {lookupMessage && (
          <Text style={lookupMessage.ok ? styles.success : styles.error}>{lookupMessage.text}</Text>
        )}

        {/* Name */}
        <Text style={styles.label}>Name *</Text>
        <TextInput
          style={[styles.input, errors.name && styles.inputError]}
          value={draft.name}
          onChangeText={(t) => update('name', t)}
          placeholder="e.g. Milk"
        />
        <Text style={styles.counter}>
          {draft.name.trim().length}/{NAME_MAX_LENGTH}
        </Text>
        <ErrorText message={errors.name} />

        {/* Expiry date */}
        <Text style={styles.label}>Expiry date *</Text>
        <Pressable
          style={[styles.input, styles.dateButton, errors.expiry && styles.inputError]}
          onPress={openDatePicker}
          accessibilityRole="button"
        >
          <Text style={draft.expiry ? styles.dateText : styles.placeholder}>
            {draft.expiry
              ? `${formatDate(draft.expiry)} (${daysText(daysLeft(draft.expiry))})`
              : 'Choose a date'}
          </Text>
        </Pressable>
        {Platform.OS === 'ios' && showIosPicker && (
          <DateTimePicker
            value={pickerValue}
            mode="date"
            display="inline"
            minimumDate={minimumDate}
            onValueChange={(_event, date) => update('expiry', toDateKey(date))}
          />
        )}
        <ErrorText message={errors.expiry} />

        {/* Rule C extra field */}
        {kind === 'price' && (
          <>
            <Text style={styles.label}>Price ({CURRENCY}) *</Text>
            <TextInput
              style={[styles.input, errors.price && styles.inputError]}
              value={draft.priceText}
              onChangeText={(t) => update('priceText', t)}
              placeholder="e.g. 3.50"
              keyboardType="decimal-pad"
            />
            <ErrorText message={errors.price} />
          </>
        )}

        {kind === 'storage' && (
          <>
            <Text style={styles.label}>Storage location *</Text>
            <ChoiceChips
              options={STORAGE_LOCATIONS}
              value={draft.location}
              onChange={(v) => update('location', v)}
              hasError={!!errors.location}
            />
            <ErrorText message={errors.location} />
          </>
        )}

        {kind === 'quantity' && (
          <>
            <Text style={styles.label}>Quantity *</Text>
            <TextInput
              style={[styles.input, errors.quantity && styles.inputError]}
              value={draft.quantityText}
              onChangeText={(t) => update('quantityText', t)}
              placeholder="e.g. 2"
              keyboardType="number-pad"
            />
            <ErrorText message={errors.quantity} />
            <Text style={styles.label}>Unit *</Text>
            <ChoiceChips options={UNITS} value={draft.unit} onChange={(v) => update('unit', v)} hasError={!!errors.unit} />
            <ErrorText message={errors.unit} />
          </>
        )}

        <Pressable style={styles.saveButton} onPress={onSave} accessibilityRole="button">
          <Text style={styles.buttonText}>Save</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 15, fontWeight: '600', color: '#424242', marginTop: 16, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#BDBDBD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputError: { borderColor: '#D32F2F', borderWidth: 2 },
  error: { color: '#D32F2F', marginTop: 4, fontSize: 14 },
  success: { color: '#2E7D32', marginTop: 4, fontSize: 14 },
  counter: { alignSelf: 'flex-end', color: '#9E9E9E', fontSize: 12, marginTop: 2 },
  barcodeRow: { flexDirection: 'row', gap: 8 },
  lookupButton: {
    backgroundColor: '#1565C0',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    minWidth: 96,
    alignItems: 'center',
  },
  disabled: { opacity: 0.5 },
  dateButton: { justifyContent: 'center', minHeight: 46 },
  dateText: { fontSize: 16, color: '#212121' },
  placeholder: { fontSize: 16, color: '#9E9E9E' },
  saveButton: { backgroundColor: '#2E7D32', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 28 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
