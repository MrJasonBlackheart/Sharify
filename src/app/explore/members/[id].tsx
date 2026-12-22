import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { AppHeader } from '@/components/app-controls';
import { useAppSheets } from '@/components/app-sheets';
import { Avatar } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { useCommunity } from '@/state/community-context';

export default function GroupMembersPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { groups, displayName } = useCommunity();
  const { openPerson } = useAppSheets();
  const group = groups.find((item) => item.id === id);
  const label = (name: string) => (name === 'You' ? `${displayName} (you)` : name);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
      <AppHeader title={group ? `${group.name} Members` : 'Members'} />
      <Pressable onPress={() => router.back()} accessibilityRole="button" style={styles.back}>
        <Text style={styles.backText}>← Back</Text>
      </Pressable>
      {!group && <Text style={styles.muted}>This group is not available.</Text>}
      {group?.memberNames.map((name) => (
        <Pressable key={name} onPress={() => openPerson(name)} accessibilityRole="link" style={styles.row}>
          <Avatar name={name} size={30} /><Text style={styles.rowText}>{label(name)}</Text>
          {name === group.creator && <Text style={styles.kind}>STARTED GROUP</Text>}
        </Pressable>
      ))}
      {group && group.members > group.memberNames.length && <Text style={styles.muted}>and {group.members - group.memberNames.length} more members</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, gap: 8, maxWidth: 760, width: '100%', alignSelf: 'center' },
  back: { alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { color: Palette.green, fontSize: 12, fontWeight: '800' },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: Palette.line },
  rowText: { flex: 1, color: Palette.ink, fontSize: 13, fontWeight: '700' },
  kind: { color: Palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  muted: { color: Palette.muted, fontSize: 12 },
});
