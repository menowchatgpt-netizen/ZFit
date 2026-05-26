import React from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from './Text';
import { spacing } from '@/theme/tokens';

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      <Text variant="micro" color="textMuted" style={styles.title}>
        {title.toUpperCase()}
      </Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.lg,
  },
  title: { letterSpacing: 1.4 },
});
