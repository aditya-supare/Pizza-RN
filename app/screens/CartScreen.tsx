import React from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { useCart } from '../store/cart';

function money(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
}

export default function CartScreen() {
  // Select the map (stable reference from Zustand), then memoize the array
  const itemsMap = useCart((s) => s.items);
  const items = React.useMemo(() => Object.values(itemsMap), [itemsMap]);

  // Select primitives/functions individually
  const inc = useCart((s) => s.inc);
  const dec = useCart((s) => s.dec);
  const remove = useCart((s) => s.remove);

  const subtotal = useCart((s) => s.subtotal());
  const tax = useCart((s) => s.tax());
  const delivery = useCart((s) => s.delivery());
  const total = useCart((s) => s.total());

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.key)}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListEmptyComponent={<Text>Your cart is empty</Text>}
        renderItem={({ item }) => (
          <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 12 }}>
            <Text style={{ fontWeight: '700' }}>{item.name} • {item.size}</Text>
            <Text style={{ marginTop: 4 }}>{money(item.unit_price_cents)} × {item.quantity}</Text>
            <View style={{ flexDirection: 'row', marginTop: 8 }}>
              <Pressable onPress={() => dec(item.key)} style={{ padding: 8, backgroundColor: '#eee', borderRadius: 8, marginRight: 8 }}>
                <Text>-</Text>
              </Pressable>
              <Pressable onPress={() => inc(item.key)} style={{ padding: 8, backgroundColor: '#eee', borderRadius: 8, marginRight: 8 }}>
                <Text>+</Text>
              </Pressable>
              <Pressable onPress={() => remove(item.key)} style={{ padding: 8, backgroundColor: '#fee', borderRadius: 8 }}>
                <Text>Remove</Text>
              </Pressable>
            </View>
            <Text style={{ marginTop: 8, fontWeight: '700' }}>
              Line total: {money(item.unit_price_cents * item.quantity)}
            </Text>
          </View>
        )}
      />

      <View style={{ padding: 16, backgroundColor: '#fff', borderRadius: 12, marginTop: 16 }}>
        <Row label="Subtotal" value={subtotal} />
        <Row label="Tax" value={tax} />
        <Row label="Delivery" value={delivery} />
        <View style={{ height: 8 }} />
        <Row label="Total" value={total} bold />
      </View>

      <Pressable onPress={() => {}} style={{ backgroundColor: '#111', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 16 }}>
        <Text style={{ color: '#fff', fontWeight: '700' }}>Checkout</Text>
      </Pressable>
    </View>
  );
}

function Row({ label, value, bold = false }: { label: string; value: number; bold?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 4 }}>
      <Text style={{ fontWeight: bold ? '700' : '400' }}>{label}</Text>
      <Text style={{ fontWeight: bold ? '700' : '400' }}>{money(value)}</Text>
    </View>
  );
}
