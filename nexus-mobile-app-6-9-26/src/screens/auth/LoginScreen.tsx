import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { ShieldCheck, Wrench, Building2, Lock, Mail } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, typography, spacing } from '../../theme';
import { Input, Button } from '../../components/common';

export const LoginScreen: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      await login(email.trim(), password.trim());
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid login credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (role: 'ADMIN' | 'OFFICE' | 'STAFF') => {
    if (role === 'ADMIN') {
      setEmail('admin@nexusfms.com');
      setPassword('Password123!');
    } else if (role === 'OFFICE') {
      setEmail('office@nexusfms.com');
      setPassword('admin123');
    } else {
      setEmail('demo@gmail.com');
      setPassword('123456');
    }
    setErrorMessage('');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Brand Header Banner */}
        <View style={styles.header}>
          <View style={styles.logoBadgeCentred}>
            <Text style={styles.logoTextCentred}>NEXUS</Text>
          </View>
          <Text style={styles.brandTitleCentred}>Nexus FMS</Text>
          <Text style={styles.brandSubtitleCentred}>Facility Management System</Text>
        </View>

        {/* Login Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>
          <Text style={styles.cardSubtitle}>Enter your system credentials to continue</Text>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Input
            label="Email Address"
            placeholder="technician@nexusfms.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              setErrorMessage('');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Input
            label="Password"
            placeholder="••••••••••••"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              setErrorMessage('');
            }}
            isPassword
            autoCapitalize="none"
          />

          <Button
            title="Sign In to System"
            onPress={handleLogin}
            loading={loading}
            size="lg"
            style={styles.signInButton}
          />

          {/* Quick Demo Credentials Picker */}
          <View style={styles.demoSection}>
            <Text style={styles.demoTitle}>Quick Select Login Role:</Text>
            <View style={styles.demoRow}>
              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => setDemoCredentials('ADMIN')}
              >
                <ShieldCheck size={12} color={colors.primary} />
                <Text style={styles.demoChipText}>Admin</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => setDemoCredentials('OFFICE')}
              >
                <Building2 size={12} color={colors.primary} />
                <Text style={styles.demoChipText}>Office Team</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.demoChip}
                onPress={() => setDemoCredentials('STAFF')}
              >
                <Wrench size={12} color={colors.primary} />
                <Text style={styles.demoChipText}>Technician</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.base,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingTop: spacing.lg,
  },
  logoBadgeCentred: {
    backgroundColor: '#ffffff',
    width: 68,
    height: 68,
    borderRadius: 34, // circular badge
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: spacing.md,
  },
  logoTextCentred: {
    color: '#00204a',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  brandTitleCentred: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.black,
    color: colors.textInverted,
    letterSpacing: 1,
  },
  brandSubtitleCentred: {
    fontSize: typography.sizes.xs,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 4,
    fontWeight: typography.weights.semibold,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.xl,
    padding: spacing.xl,
    ...spacing.shadows.lg,
  },
  cardTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  errorBox: {
    backgroundColor: colors.dangerLight,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: spacing.borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: typography.sizes.xs,
    color: colors.dangerDark,
    fontWeight: typography.weights.semibold,
  },
  signInButton: {
    marginTop: spacing.sm,
  },
  demoSection: {
    marginTop: spacing.xl,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
  },
  demoTitle: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  demoRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  demoChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceHighlight,
    paddingVertical: 8,
    borderRadius: spacing.borderRadius.md,
    gap: 4,
  },
  demoChipText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
});
