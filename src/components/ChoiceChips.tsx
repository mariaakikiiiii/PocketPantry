import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * A row of buttons where exactly one can be selected ("chosen from a list").
 * Used for the storage location (Fridge / Freezer / Pantry) and the unit (pcs / kg / L).
 */
export function ChoiceChips<T extends string>(props: {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  hasError?: boolean;
}) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {props.options.map((option) => {
        const selected = option === props.value;
        return (
          <Pressable
            key={option}
            onPress={() => props.onChange(option)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={[styles.chip, selected && styles.selected, props.hasError && !selected && styles.error]}
          >
            <Text style={[styles.text, selected && styles.selectedText]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#9E9E9E', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 8 },
  selected: { backgroundColor: '#2E7D32', borderColor: '#2E7D32' },
  error: { borderColor: '#D32F2F' },
  text: { fontSize: 15, color: '#212121' },
  selectedText: { color: '#fff', fontWeight: '600' },
});
