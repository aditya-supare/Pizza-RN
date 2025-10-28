import React, { useRef } from 'react';
import { Animated, Pressable, ViewStyle } from 'react-native';

type Props = {
  onPress?: () => void;
  style?: ViewStyle | ViewStyle[];
  children: React.ReactNode;
};

export function BouncyButton({ onPress, style, children }: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (to: number, cb?: () => void) => {
    Animated.spring(scale, {
      toValue: to,
      useNativeDriver: true,
      friction: 3,
      tension: 120,
    }).start(() => cb && cb());
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPressIn={() => animate(0.98)}
        onPressOut={() => animate(1)}
        onPress={onPress}
        style={style}
        android_ripple={{ color: '#222', borderless: false }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
