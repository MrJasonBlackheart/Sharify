import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader, SectionTitle } from '@/components/app-controls';
import { useAppSheets } from '@/components/app-sheets';
import { Avatar } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { getListingStatus, useCommunity } from '@/state/community-context';

export default function GroupPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { groups, listings, now, displayName } = useCommunity();
  const { openPerson } = useAppSheets();
  const group = groups.find((item) => item.id === id);
  const label = (name: string) => (name === 'You' ? `${displayName} (you)` : name);
  const activeListings = group ? listings.filter((listing) =>
    listing.groupIds.includes(group.id) && !['completed', 'expired'].includes(getListingStatus(listing, now))) : [];

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
      <AppHeader title={group?.name ?? 'Group'} />
      <Pressable onPress={() => router.navigate('/explore')} accessibilityRole="link" style={styles.back}>
        <Text style={styles.backText}>← {navTitles.groups}</Text>
      </Pressable>
      {!group && <Text style={styles.muted}>This group is not available.</Text>}
      {group && <>
        <View style={styles.identity}>
          <View style={[styles.groupMark, { backgroundColor: group.color }]}><Text style={styles.groupInitial}>{group.name.slice(0, 1)}</Text></View>
          <Text style={styles.description}>{group.description}</Text>
        </View>
        <View style={styles.facts}>
          <Text style={styles.fact}>Started by <Text style={styles.factStrong}>{label(group.creator)}</Text></Text>
          <Text style={styles.fact}>{group.members} {group.members === 1 ? 'member' : 'members'}</Text>
          <Text style={styles.fact}>{group.canInvite ? 'Any member can invite' : 'Only the creator invites'}</Text>
          <Text style={styles.fact}>{activeListings.length} active {activeListings.length === 1 ? 'listing' : 'listings'}</Text>
        </View>
        <SectionTitle title="Members" />
        {group.memberNames.map((name) => (
          <Pressable key={name} onPress={() => openPerson(name)} accessibilityRole="link" style={styles.row}>
            <Avatar name={name} size={30} /><Text style={styles.rowText}>{label(name)}</Text>
            {name === group.creator && <Text style={styles.kind}>STARTED GROUP</Text>}
          </Pressable>
        ))}
        {group.members > group.memberNames.length && <Text style={styles.muted}>and {group.members - group.memberNames.length} more members</Text>}
      </>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, gap: 8, maxWidth: 760, width: '100%', alignSelf: 'center' },
  back: { alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { color: Palette.green, fontSize: 12, fontWeight: '800' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 },
  groupMark: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  groupInitial: { color: Palette.white, fontFamily: 'Georgia', fontSize: 28 },
  description: { flex: 1, color: Palette.muted, fontSize: 13, lineHeight: 19 },
  facts: { gap: 5, padding: 12, borderRadius: 6, backgroundColor: Palette.greenSoft },
  fact: { color: Palette.ink, fontSize: 12 },
  factStrong: { fontWeight: '800' },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: Palette.line },
  rowText: { flex: 1, color: Palette.ink, fontSize: 13, fontWeight: '700' },
  kind: { color: Palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  muted: { color: Palette.muted, fontSize: 12 },
});
