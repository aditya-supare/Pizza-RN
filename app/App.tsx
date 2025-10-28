import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer, DefaultTheme, Theme } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackNavigationOptions } from '@react-navigation/native-stack';
import CatalogScreen from './screens/CatalogScreen';
import PizzaDetailScreen from './screens/PizzaDetailScreen';
import CartScreen from './screens/CartScreen';
import { Pressable, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CartHeaderButton } from './components/CartHeaderButton';

const queryClient = new QueryClient();
const Stack = createNativeStackNavigator();

const navTheme: Theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: '#ffffff' } };

// function HeaderCartButton() {
//   const nav = useNavigation<any>();
//   return (
//     <Pressable onPress={() => nav.navigate('Cart')} style={{ paddingHorizontal:8, paddingVertical:4 }} android_ripple={{ color:'#ddd', borderless:true }}>
//       <Text style={{ fontWeight:'700' }}>Cart</Text>
//     </Pressable>
//   );
// }

export default function App() {
  const screenOptions = React.useCallback(
    ({ theme }: any): NativeStackNavigationOptions => ({
      headerShown: true,
      headerTransparent: false,
      headerTintColor: theme.colors.text,
      animation: 'slide_from_right'
    }),
    []
  );

  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen name="Catalog" component={CatalogScreen} options={{ title: 'Menu', headerRight: () => <CartHeaderButton /> }} />
          <Stack.Screen name="PizzaDetail" component={PizzaDetailScreen} options={{ title: 'Pizza', headerRight: () => <CartHeaderButton /> }} />
          <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Your Cart' }} />
        </Stack.Navigator>
      </NavigationContainer>
    </QueryClientProvider>
  );
}
