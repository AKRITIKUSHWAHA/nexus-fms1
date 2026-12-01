import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

import { AuthNavigator } from './AuthNavigator';
import { TechNavigator } from './TechNavigator';
import { OfficeNavigator } from './OfficeNavigator';
import { AdminNavigator } from './AdminNavigator';

export const RootNavigator: React.FC = () => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated || !user) {
    return <AuthNavigator />;
  }

  switch (user.role) {
    case 'OFFICE_ADMIN':
      return <AdminNavigator />;
    case 'OFFICE_TEAM':
      return <OfficeNavigator />;
    case 'MAINTENANCE_STAFF':
    default:
      return <TechNavigator />;
  }
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
