import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, typography, spacing } from '../../theme';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral';
  bgColor?: string;
  textColor?: string;
  borderColor?: string;
  size?: 'sm' | 'md';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'neutral',
  bgColor,
  textColor,
  borderColor,
  size = 'md',
  style,
  textStyle,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return { bg: colors.accentLight, text: colors.primary, border: colors.accentDark };
      case 'success':
        return { bg: colors.successLight, text: colors.successDark, border: '#a7f3d0' };
      case 'warning':
        return { bg: colors.warningLight, text: colors.warningDark, border: '#fde68a' };
      case 'danger':
        return { bg: colors.dangerLight, text: colors.dangerDark, border: '#fca5a5' };
      case 'info':
        return { bg: colors.infoLight, text: colors.infoDark, border: '#bfdbfe' };
      case 'purple':
        return { bg: colors.purpleLight, text: colors.purpleDark, border: '#ddd6fe' };
      default:
        return { bg: colors.surfaceHighlight, text: colors.textSecondary, border: colors.border };
    }
  };

  const vStyles = getVariantStyles();
  const isSmall = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bgColor || vStyles.bg,
          borderColor: borderColor || vStyles.border,
          paddingVertical: isSmall ? 2 : 4,
          paddingHorizontal: isSmall ? 6 : 8,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor || vStyles.text,
            fontSize: isSmall ? 10 : typography.sizes.xs,
          },
          textStyle,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: spacing.borderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
});
