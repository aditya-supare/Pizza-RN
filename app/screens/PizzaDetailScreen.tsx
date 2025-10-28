import React, { use } from 'react';
import { View, Text, Image, Pressable, ScrollView } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { useCart } from '../store/cart';
import { BouncyButton } from '../components/AnimationPress';


type Pizza = { id: number; name: string; description: string | null; image_url: string | null; is_active: boolean; };
type PizzaSize = { id: number; pizza_id: number; size: 'small'|'medium'|'large'|'xl'; price_cents: number; is_active: boolean; };
type Params = { pizza: Pizza & { pizza_sizes: PizzaSize[] } };

function money(cents: number) { return new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(cents/100); }


export default function PizzaDetailScreen() {
  const { params } = useRoute<RouteProp<Record<string, Params>, string>>();
  const pizza = params.pizza;
  const [sel, setSel] = React.useState<PizzaSize | null>(
    pizza.pizza_sizes.find(s => s.size === 'medium') ?? pizza.pizza_sizes[0] ?? null
  );
  const add = useCart((s : any) => s.add);
  

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>

      {pizza.image_url ? <Image source={{ uri: pizza.image_url }} style={{ width:'100%', height:220, borderRadius:12 }} /> : null}
      <Text style={{ fontSize:24, fontWeight:'700' }}>{pizza.name}</Text>
      {pizza.description ? <Text style={{ color:'#333' }}>{pizza.description}</Text> : null}

      <Text style={{ marginTop: 8, fontWeight:'700' }}>{sel ? money(sel.price_cents) : ''}</Text>

      <View style={{ flexDirection:'row', flexWrap:'wrap', gap: 8 }}>
        {pizza.pizza_sizes.filter(s => s.is_active).map((s) => {
          const selected = sel?.id === s.id;
          return (
            <Pressable
              key={s.id}
              onPress={() => setSel(s)}
              style={{ paddingVertical:8, paddingHorizontal:12, borderRadius:999, borderWidth:1, borderColor: selected ? '#111' : '#ccc', backgroundColor: selected ? '#eee' : '#fff' }}
            >
              <Text style={{ fontWeight:'600', textTransform:'capitalize' }}>{s.size} • {money(s.price_cents)}</Text>
            </Pressable>
          );
        })}
      </View>

      <BouncyButton
        onPress={() => { if (!sel) return; add({ pizza_id: pizza.id, name: pizza.name, size: sel.size, unit_price_cents: sel.price_cents, image_url: pizza.image_url }, 1); }}
        style={{ backgroundColor:'#111', paddingVertical:14, borderRadius:10, alignItems:'center', marginTop:16 }}
      >
        <Text style={{ color:'#fff', fontWeight:'700' }}>
          Add to Cart • {sel ? money(sel.price_cents) : ''}
        </Text>
      </BouncyButton>

    </ScrollView>
  );
}
