import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import MainTabNavigator from './MainTabNavigator';
import ClientFormScreen from '../screens/Clients/ClientFormScreen';
import ClientDetailScreen from '../screens/Clients/ClientDetailScreen';
import ProductFormScreen from '../screens/Products/ProductFormScreen';
import ProductDetailScreen from '../screens/Products/ProductDetailScreen';
import VisitFormScreen from '../screens/Visits/VisitFormScreen';
import VisitDetailScreen from '../screens/Visits/VisitDetailScreen';
import VisitCheckInScreen from '../screens/Visits/VisitCheckInScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          headerStyle: {
            backgroundColor: '#6200ee',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ClientForm"
          component={ClientFormScreen}
          options={({ route }) => ({
            title: route.params?.clientId ? 'Edit Client' : 'New Client',
          })}
        />
        <Stack.Screen
          name="ClientDetail"
          component={ClientDetailScreen}
          options={{ title: 'Client Details' }}
        />
        <Stack.Screen
          name="ProductForm"
          component={ProductFormScreen}
          options={({ route }) => ({
            title: route.params?.productId ? 'Edit Product' : 'New Product',
          })}
        />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{ title: 'Product Details' }}
        />
        <Stack.Screen
          name="VisitForm"
          component={VisitFormScreen}
          options={({ route }) => ({
            title: route.params?.visitId ? 'Edit Visit' : 'Schedule Visit',
          })}
        />
        <Stack.Screen
          name="VisitDetail"
          component={VisitDetailScreen}
          options={{ title: 'Visit Details' }}
        />
        <Stack.Screen
          name="VisitCheckIn"
          component={VisitCheckInScreen}
          options={{ title: 'Check In' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
