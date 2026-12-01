import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors, typography, spacing } from '../../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'light';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          container: styles.primaryContainer,
          text: styles.primaryText,
        };
      case 'secondary':
        return {
          container: styles.secondaryContainer,
          text: styles.secondaryText,
        };
      case 'outline':
        return {
          container: styles.outlineContainer,
          text: styles.outlineText,
        };
      case 'danger':
        return {
          container: styles.dangerContainer,
          text: styles.dangerText,
        };
      case 'success':
        return {
          container: styles.successContainer,
          text: styles.successText,
        };
      case 'light':
        return {
          container: styles.lightContainer,
          text: styles.lightText,
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          paddingVertical: 8,
          paddingHorizontal: 12,
          fontSize: typography.sizes.sm,
        };
      case 'lg':
        return {
          paddingVertical: 14,
          paddingHorizontal: 20,
          fontSize: typography.sizes.md,
        };
      default:
        return {
          paddingVertical: 12,
          paddingHorizontal: 16,
          fontSize: typography.sizes.base,
        };
    }
  };

  const vStyles = getVariantStyles();
  const sStyles = getSizeStyles();

  return (
    <TouchableOpacity
      style={[
        styles.baseContainer,
        vStyles.container,
        { paddingVertical: sStyles.paddingVertical, paddingHorizontal: sStyles.paddingHorizontal },
        disabled && styles.disabledContainer,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'light' ? colors.primary : colors.textInverted}
        />
      ) : (
        <>
          {icon && icon}
          <Text
            style={[
              styles.baseText,
              vStyles.text,
              { fontSize: sStyles.fontSize },
              icon ? { marginLeft: spacing.sm } : null,
              disabled && styles.disabledText,
              textStyle,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  baseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: spacing.borderRadius.md,
    ...spacing.shadows.sm,
  },
  baseText: {
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  primaryContainer: {
    backgroundColor: colors.primary,
  },
  primaryText: {
    color: colors.textInverted,
  },
  secondaryContainer: {
    backgroundColor: colors.accent,
  },
  secondaryText: {
    color: colors.textInverted,
  },
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.borderDark,
    shadowOpacity: 0,
    elevation: 0,
  },
  outlineText: {
    color: colors.textPrimary,
  },
  dangerContainer: {
    backgroundColor: colors.danger,
  },
  dangerText: {
    color: colors.textInverted,
  },
  successContainer: {
    backgroundColor: colors.success,
  },
  successText: {
    color: colors.textInverted,
  },
  lightContainer: {
    backgroundColor: colors.surfaceHighlight,
    shadowOpacity: 0,
    elevation: 0,
  },
  lightText: {
    color: colors.primary,
  },
  disabledContainer: {
    opacity: 0.5,
    backgroundColor: colors.borderDark,
  },
  disabledText: {
    color: colors.textMuted,
  },
});
