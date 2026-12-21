import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { useAppSheets } from '@/components/app-sheets';
import { Palette } from '@/constants/community-theme';

export function Avatar({ name, size = 38, tone = 'mint' }: { name: string; size?: number; tone?: 'mint' | 'ochre' }) {
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }, tone === 'ochre' ? styles.ochre : styles.mint]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.47 }]}>{name.slice(0, 1)}</Text>
    </View>
  );
}

export function PersonLink({ name, style }: { name: string; style?: StyleProp<TextStyle> }) {
  const { openPerson } = useAppSheets();
  return (
    <Pressable onPress={() => openPerson(name)} accessibilityRole="link" accessibilityLabel={`View ${name}'s profile`}>
      <Text style={style}>{name}</Text>
    </Pressable>
  );
}

export function PersonAvatarLink({ name, size, tone }: { name: string; size?: number; tone?: 'mint' | 'ochre' }) {
  const { openPerson } = useAppSheets();
  return (
    <Pressable onPress={() => openPerson(name)} accessibilityRole="link" accessibilityLabel={`View ${name}'s profile`}>
      <Avatar name={name} size={size} tone={tone} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  mint: { backgroundColor: Palette.greenSoft },
  ochre: { backgroundColor: Palette.amberSoft },
  avatarText: { color: Palette.ink, fontFamily: 'Georgia' },
});
