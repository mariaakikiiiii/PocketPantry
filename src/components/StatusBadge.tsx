import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Status, STATUS_COLORS } from '../logic/status';

/** Coloured pill: Expired (red), Soon (orange), OK (green). */
export function StatusBadge({ status }: { status: Status }) {
  return (
    <View style={[styles.badge, { backgroundColor: STATUS_COLORS[status] }]}>
      <Text style={styles.text}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  text: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
