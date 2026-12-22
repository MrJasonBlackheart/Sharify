import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton, SectionTitle } from '@/components/app-controls';
import { Avatar } from '@/components/person-link';
import { GroupLink } from '@/components/group-link';
import { Palette } from '@/constants/community-theme';
import { getListingStatus, useCommunity } from '@/state/community-context';

export function ProfileSheet({ name, onClose }: { name: string | null; onClose: () => void }) {
  const { groups, listings, now, blockedPeople, blockPerson, unblockPerson } = useCommunity();
  const isActive = (status: string) => status !== 'completed' && status !== 'expired';

  const personName = name ?? '';
  const isBlocked = blockedPeople.includes(personName);
  const sharedGroups = groups.filter((item) => item.memberNames.includes(personName));
  const personListings = listings.filter((listing) =>
    listing.owner === personName && isActive(getListingStatus(listing, now)) && listing.groupIds.some((id) => sharedGroups.some((item) => item.id === id)));

  return (
    <Modal visible={!!name} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{personName}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close profile" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <>
            <View style={styles.identity}><Avatar name={personName} size={64} /><Text style={styles.identityName}>{personName}</Text></View>
            <ActionButton label={isBlocked ? 'Unblock this person' : 'Block this person'} onPress={() => (isBlocked ? unblockPerson(personName) : blockPerson(personName))} tone="light" small />
            <SectionTitle title="Groups you share" />
            {sharedGroups.length ? sharedGroups.map((item) => (
              <View key={item.id} style={styles.row}><View style={[styles.dot, { backgroundColor: item.color }]} /><GroupLink id={item.id} style={styles.rowText} /></View>
            )) : <Text style={styles.muted}>No groups in common.</Text>}
            <SectionTitle title="Active in your groups" />
            {personListings.length ? personListings.map((listing) => (
              <View key={listing.id} style={styles.row}><Text style={styles.rowText}>{listing.title}</Text><Text style={styles.kind}>{listing.kind === 'wish' ? 'REQUEST' : 'OFFER'}</Text></View>
            )) : <Text style={styles.muted}>Nothing active right now.</Text>}
            <Text style={styles.footnote}>Only a name is shown. No contact details, address, or location are collected. Members are fictional demo accounts.</Text>
          </>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 8, paddingBottom: 42, maxWidth: 700, width: '100%', alignSelf: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 },
  identityName: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 22 },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: Palette.line },
  rowText: { flex: 1, color: Palette.ink, fontSize: 13, fontWeight: '700' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  kind: { color: Palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  muted: { color: Palette.muted, fontSize: 12 },
  footnote: { color: Palette.muted, fontSize: 10, lineHeight: 15, marginTop: 10 },
});
