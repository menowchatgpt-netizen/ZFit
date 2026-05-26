import React, { useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AnimatedPressable } from '@/components/common/AnimatedPressable';
import { GlassCard } from '@/components/common/GlassCard';
import { useTheme } from '@/theme/ThemeProvider';
import { useT } from '@/i18n';
import { radii, spacing, typography } from '@/theme/tokens';

export interface ChatComposerProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatComposer({ onSend, disabled }: ChatComposerProps) {
  const { colors } = useTheme();
  const t = useT();
  const [text, setText] = useState('');

  const send = () => {
    const v = text.trim();
    if (!v || disabled) return;
    setText('');
    onSend(v);
  };

  return (
    <GlassCard radius="xl" elevated style={styles.wrap} padding={6}>
      <View style={styles.row}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={t('chat.placeholder')}
          placeholderTextColor={colors.textDim}
          selectionColor={colors.primary}
          style={[styles.input, { color: colors.text }]}
          multiline
          maxLength={2000}
          editable={!disabled}
          blurOnSubmit={Platform.OS !== 'ios'}
          onSubmitEditing={send}
        />
        <AnimatedPressable
          onPress={send}
          haptic="medium"
          style={[
            styles.sendBtn,
            { backgroundColor: text.trim() && !disabled ? colors.ai : colors.surfaceMuted },
          ]}
        >
          <Ionicons
            name="arrow-up"
            size={18}
            color={text.trim() && !disabled ? '#fff' : colors.textDim}
          />
        </AnimatedPressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs, padding: 4 },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    paddingHorizontal: spacing.sm,
    paddingVertical: 10,
    borderRadius: radii.md,
    ...typography.body,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
