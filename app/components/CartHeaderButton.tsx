import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export function CartHeaderButton() {
  const nav = useNavigation<any>();
  return (
    <Pressable
      onPress={() => nav.navigate('Cart')}
      style={{ paddingHorizontal: 8, paddingVertical: 4, flexDirection: 'row', alignItems: 'center' }}
      android_ripple={{ color: '#ddd', borderless: true }}
    >
      <Ionicons name="cart" size={16} color="#000" style={{ marginRight: 6 }} />
      <Text style={{ fontWeight: '700' }}>Cart</Text>
    </Pressable>
  );
}
