import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AnimatedPressable } from '@/components/common/AnimatedPressable';
import { Input } from '@/components/common/Input';
import { Text } from '@/components/common/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { radii, spacing } from '@/theme/tokens';

export interface TagsInputProps {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}

export function TagsInput({ values, onChange, placeholder }: TagsInputProps) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState('');

  const add = () => {
    const v = draft.trim();
    if (!v || values.includes(v.toLowerCase())) return;
    onChange([...values, v.toLowerCase()]);
    setDraft('');
  };

  const remove = (i: number) => onChange(values.filter((_, idx) => idx !== i));

  return (
    <View>
      <Input
        value={draft}
        onChangeText={setDraft}
        placeholder={placeholder}
        returnKeyType="done"
        onSubmitEditing={add}
        rightAdornment={
          <AnimatedPressable onPress={add}>
            <Ionicons name="add-circle" size={24} color={colors.primary} />
          </AnimatedPressable>
        }
      />
      <View style={styles.chips}>
        {values.map((v, i) => (
          <AnimatedPressable
            key={`${v}-${i}`}
            onPress={() => remove(i)}
            style={[styles.chip, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
          >
            <Text variant="caption">{v}</Text>
            <Ionicons name="close" size={14} color={colors.textMuted} style={styles.chipX} />
          </AnimatedPressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipX: { marginLeft: 6 },
});
