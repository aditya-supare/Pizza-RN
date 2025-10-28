import React from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable, Image } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../utils/supabase';
import { useNavigation } from '@react-navigation/native';

type Pizza = { id: number; name: string; description: string | null; image_url: string | null; is_active: boolean };
type PizzaSize = { id: number; pizza_id: number; size: 'small'|'medium'|'large'|'xl'; price_cents: number; is_active: boolean };

function money(cents: number) {
  return new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(cents/100);
}

function minActivePrice(sizes: PizzaSize[] | null | undefined) {
  const list = (sizes ?? []).filter((s) => s?.is_active);
  return list.length ? Math.min(...list.map((s) => s.price_cents)) : 0;
}

async function fetchPizzas() {
  // Select pizzas with sizes; if your relation name differs, adjust here.
  const { data, error } = await supabase
    .from('pizzas')
    .select('id,name,description,image_url,is_active,pizza_sizes(id,pizza_id,size,price_cents,is_active)')
    .eq('is_active', true);
  if (error) throw error;
  // Normalize pizza_sizes to always be an array
  return (data ?? []).map((p: any) => ({ ...p, pizza_sizes: Array.isArray(p.pizza_sizes) ? p.pizza_sizes : [] })) as Array<
    Pizza & { pizza_sizes: PizzaSize[] }
  >;
}

export default function CatalogScreen() {
  const nav = useNavigation<any>();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['pizzas'], queryFn: fetchPizzas });

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <Text>Failed to load menu</Text>
        <Pressable onPress={() => refetch()} style={{ marginTop: 12 }}>
          <Text style={{ fontWeight: '700' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const list = data ?? [];

  if (list.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ fontSize: 16, marginBottom: 8 }}>No pizzas found</Text>
        <Text style={{ color: '#666', textAlign: 'center' }}>
          Add rows in Supabase tables or check RLS select policies for pizzas and pizza_sizes.
        </Text>
        <Pressable onPress={() => refetch()} style={{ marginTop: 16 }}>
          <Text style={{ fontWeight: '700' }}>Refresh</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <FlatList
      data={list}
      keyExtractor={(p) => String(p.id)}
      contentContainerStyle={{ padding: 16, rowGap: 12 }}
      renderItem={({ item }) => {
        const min = minActivePrice(item.pizza_sizes);
        return (
          <Pressable
            onPress={() => nav.navigate('PizzaDetail', { pizza: item })}
            style={{ backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' }}
          >
            {item.image_url ? (
              <Image source={{ uri: item.image_url }} style={{ width: '100%', height: 140 }} />
            ) : null}
            <View style={{ padding: 12 }}>
              <Text style={{ fontSize: 18, fontWeight: '600' }}>{item.name}</Text>
              {item.description ? <Text style={{ color: '#555', marginTop: 4 }}>{item.description}</Text> : null}
              <Text style={{ marginTop: 8, fontWeight: '700' }}>{money(min)}</Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}
