import React from 'react';
import { Text as RNText, TextProps as RNTextProps, TextStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { typography } from '@/theme/tokens';

type Variant = keyof typeof typography;

export interface TextProps extends RNTextProps {
  variant?: Variant;
  /** semantic color from theme */
  color?: 'text' | 'textMuted' | 'textDim' | 'primary' | 'ai' | 'danger' | 'success' | 'warning' | 'onPrimary';
  /** raw color override (wins over `color`) */
  tint?: string;
  align?: TextStyle['textAlign'];
}

export function Text({
  variant = 'body',
  color = 'text',
  tint,
  align,
  style,
  ...rest
}: TextProps) {
  const { colors } = useTheme();
  const resolved = tint ?? colors[color];

  return (
    <RNText
      {...rest}
      style={[
        typography[variant],
        { color: resolved, textAlign: align },
        style,
      ]}
    />
  );
}
