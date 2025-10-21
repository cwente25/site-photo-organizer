import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types';

// Import screens
import BrowserScreen from '../screens/BrowserScreen';
import CameraScreen from '../screens/CameraScreen';
import PhotoDetailScreen from '../screens/PhotoDetailScreen';

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Browser"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#2563eb',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="Browser"
          component={BrowserScreen}
          initialParams={{ folderId: null }}
          options={{ title: 'Site Photos' }}
        />
        <Stack.Screen
          name="Camera"
          component={CameraScreen}
          options={{
            title: 'Take Photo',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="PhotoDetail"
          component={PhotoDetailScreen}
          options={{ title: 'Photo Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
