import type { StyleProp, TextStyle } from 'react-native';
import { Pressable, Text } from 'react-native';

import { useAppSheets } from '@/components/app-sheets';
import { useCommunity } from '@/state/community-context';

// Accepts a group id, or a group name for data that only stores the name.
export function GroupLink({ id, name, style }: { id?: string; name?: string; style?: StyleProp<TextStyle> }) {
  const { groups } = useCommunity();
  const { openGroup } = useAppSheets();
  const group = groups.find((item) => (id ? item.id === id : item.name === name));
  const text = group?.name ?? name ?? 'Group';
  if (!group) return <Text style={style}>{text}</Text>;
  return (
    <Pressable onPress={() => openGroup(group.id)} accessibilityRole="link" accessibilityLabel={`View ${group.name} group`}>
      <Text style={style}>{text}</Text>
    </Pressable>
  );
}
