import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProductListScreen } from '../features/products/screens/ProductList';
import { ProductDetailScreen } from '../features/products/screens/ProductDetail';
import { ProductFormScreen } from '../features/products/screens/ProductForm';

const Stack = createNativeStackNavigator();

export const AppNavigation: React.FC = () => (
  <NavigationContainer>
    <Stack.Navigator initialRouteName="List">
      <Stack.Screen name="List" component={ProductListScreen} options={{ title: 'Listado' }} />
      <Stack.Screen name="Detail" component={ProductDetailScreen} options={{ title: 'Detalle' }} />
      <Stack.Screen name="Create" component={ProductFormScreen} options={{ title: 'Crear' }} />
      <Stack.Screen name="Edit" component={ProductFormScreen} options={{ title: 'Editar' }} />
    </Stack.Navigator>
  </NavigationContainer>
);
