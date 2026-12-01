import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TechStackParamList } from '../types';

import { TechMainScreen } from '../screens/technician/TechMainScreen';
import { JobDetailScreen } from '../screens/technician/JobDetailScreen';
import { CompleteJobScreen } from '../screens/technician/CompleteJobScreen';
import { CancelJobScreen } from '../screens/technician/CancelJobScreen';
import { EditEvidenceScreen } from '../screens/technician/EditEvidenceScreen';
import { NotificationsScreen } from '../screens/common/NotificationsScreen';

const Stack = createNativeStackNavigator<TechStackParamList>();

export const TechNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TechTabs" component={TechMainScreen} />
      <Stack.Screen name="JobDetail" component={JobDetailScreen} />
      <Stack.Screen name="CompleteJob" component={CompleteJobScreen} />
      <Stack.Screen name="CancelJob" component={CancelJobScreen} />
      <Stack.Screen name="EditEvidence" component={EditEvidenceScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
};
