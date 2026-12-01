import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OfficeStackParamList } from '../types';
import { OfficeMainScreen } from '../screens/office/OfficeMainScreen';
import { NotificationsScreen } from '../screens/common/NotificationsScreen';

const Stack = createNativeStackNavigator<OfficeStackParamList>();

export const OfficeNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OfficeMain" component={OfficeMainScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
};
