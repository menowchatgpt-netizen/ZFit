import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Text } from '@/components/common/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { motion, radii, spacing } from '@/theme/tokens';

export type ChatRole = 'user' | 'assistant';

export function ChatBubble({ role, text }: { role: ChatRole; text: string }) {
  const { colors } = useTheme();
  const isUser = role === 'user';

  return (
    <Animated.View
      entering={FadeInDown.duration(motion.fast)}
      style={[styles.row, isUser ? styles.rowR : styles.rowL]}
    >
      <View style={[styles.bubble, isUser ? styles.bubbleR : styles.bubbleL]}>
        {isUser ? (
          <LinearGradient
            colors={colors.gradientPrimary as unknown as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderWidth: StyleSheet.hairlineWidth,
                borderRadius: radii.lg,
              },
            ]}
          />
        )}
        <Text
          variant="body"
          tint={isUser ? colors.onPrimary : colors.text}
          style={styles.text}
        >
          {text}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', marginBottom: spacing.sm, paddingHorizontal: spacing.lg },
  rowL: { alignItems: 'flex-start' },
  rowR: { alignItems: 'flex-end' },
  bubble: {
    maxWidth: '88%',
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  bubbleL: { borderTopLeftRadius: 6 },
  bubbleR: { borderTopRightRadius: 6 },
  text: { padding: spacing.md },
});
