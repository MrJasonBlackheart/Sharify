import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';

import { useAppSheets } from '@/components/app-sheets';
import { Palette } from '@/constants/community-theme';
import { useCommunity } from '@/state/community-context';

export function Avatar({ name, size = 38, tone = 'mint' }: { name: string; size?: number; tone?: 'mint' | 'ochre' }) {
  const { displayName, avatarUri } = useCommunity();
  const isSelf = name === 'You' || name === displayName;
  const shown = isSelf ? displayName : name;
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (isSelf && avatarUri) return <Image source={{ uri: avatarUri }} style={round} contentFit="cover" accessibilityLabel={`${shown} photo`} />;
  return (
    <View style={[styles.avatar, round, tone === 'ochre' ? styles.ochre : styles.mint]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.47 }]}>{shown.trim().slice(0, 1).toUpperCase()}</Text>
    </View>
  );
}

export function PersonLink({ name, style, showAvatar = true }: { name: string; style?: StyleProp<TextStyle>; showAvatar?: boolean }) {
  const { openPerson } = useAppSheets();
  return (
    <Pressable onPress={() => openPerson(name)} accessibilityRole="link" accessibilityLabel={`View ${name}'s profile`} style={styles.link}>
      {showAvatar && <Avatar name={name} size={18} />}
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
  link: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  mint: { backgroundColor: Palette.greenSoft },
  ochre: { backgroundColor: Palette.amberSoft },
  avatarText: { color: Palette.ink, fontFamily: 'Georgia' },
});
