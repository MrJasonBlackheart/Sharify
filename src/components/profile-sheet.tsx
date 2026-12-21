import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SectionTitle } from '@/components/app-controls';
import { Avatar } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { getListingStatus, useCommunity } from '@/state/community-context';

export type ProfileTarget = { type: 'person'; name: string } | { type: 'group'; id: string };

export function ProfileSheet({ target, onClose, onNavigate, onNavigateGroup }: {
  target: ProfileTarget | null;
  onClose: () => void;
  onNavigate: (name: string) => void;
  onNavigateGroup: (id: string) => void;
}) {
  const { groups, listings, now, displayName } = useCommunity();
  const label = (name: string) => (name === 'You' ? `${displayName} (you)` : name);
  const isActive = (status: string) => status !== 'completed' && status !== 'expired';

  const group = target?.type === 'group' ? groups.find((item) => item.id === target.id) : undefined;
  const personName = target?.type === 'person' ? target.name : '';
  const sharedGroups = groups.filter((item) => item.memberNames.includes(personName));
  const personListings = listings.filter((listing) =>
    listing.owner === personName && isActive(getListingStatus(listing, now)) && listing.groupIds.some((id) => sharedGroups.some((item) => item.id === id)));
  const groupListings = group ? listings.filter((listing) => listing.groupIds.includes(group.id) && isActive(getListingStatus(listing, now))) : [];

  return (
    <Modal visible={!!target} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>{target?.type === 'group' ? 'PRIVATE GROUP' : 'GROUP MEMBER'}</Text>
            <Text style={styles.title}>{target?.type === 'group' ? group?.name ?? 'Group' : personName}</Text>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close profile" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {target?.type === 'person' && <>
            <View style={styles.identity}><Avatar name={personName} size={64} /><Text style={styles.identityName}>{personName}</Text></View>
            <SectionTitle title="Groups you share" />
            {sharedGroups.length ? sharedGroups.map((item) => (
              <Pressable key={item.id} onPress={() => onNavigateGroup(item.id)} accessibilityRole="link" style={styles.row}>
                <View style={[styles.dot, { backgroundColor: item.color }]} /><Text style={styles.rowText}>{item.name}</Text>
              </Pressable>
            )) : <Text style={styles.muted}>No groups in common.</Text>}
            <SectionTitle title="Active in your groups" />
            {personListings.length ? personListings.map((listing) => (
              <View key={listing.id} style={styles.row}><Text style={styles.rowText}>{listing.title}</Text><Text style={styles.kind}>{listing.kind === 'wish' ? 'REQUEST' : 'OFFER'}</Text></View>
            )) : <Text style={styles.muted}>Nothing active right now.</Text>}
            <Text style={styles.footnote}>Only a name is shown. No contact details, address, or location are collected. Members are fictional demo accounts.</Text>
          </>}
          {group && <>
            <View style={styles.identity}>
              <View style={[styles.groupMark, { backgroundColor: group.color }]}><Text style={styles.groupInitial}>{group.name.slice(0, 1)}</Text></View>
              <Text style={styles.description}>{group.description}</Text>
            </View>
            <View style={styles.facts}>
              <Text style={styles.fact}>Started by <Text style={styles.factStrong}>{label(group.creator)}</Text></Text>
              <Text style={styles.fact}>{group.members} {group.members === 1 ? 'member' : 'members'}</Text>
              <Text style={styles.fact}>{group.canInvite ? 'Any member can invite' : 'Only the creator invites'}</Text>
              <Text style={styles.fact}>{groupListings.length} active {groupListings.length === 1 ? 'listing' : 'listings'}</Text>
            </View>
            <SectionTitle title="Members" />
            {group.memberNames.map((name) => (
              <Pressable key={name} onPress={() => onNavigate(name)} accessibilityRole="link" style={styles.row}>
                <Avatar name={name} size={30} /><Text style={styles.rowText}>{label(name)}</Text>
                {name === group.creator && <Text style={styles.kind}>STARTED GROUP</Text>}
              </Pressable>
            ))}
            {group.members > group.memberNames.length && <Text style={styles.muted}>and {group.members - group.memberNames.length} more members</Text>}
            <Text style={styles.footnote}>Groups are private and joinable only by invitation. Details are fictional and reset when the prototype restarts.</Text>
          </>}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  eyebrow: { color: Palette.coral, fontWeight: '800', letterSpacing: 1.4, fontSize: 10, marginBottom: 3 },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 8, paddingBottom: 42, maxWidth: 700, width: '100%', alignSelf: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 },
  identityName: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 22 },
  groupMark: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  groupInitial: { color: Palette.white, fontFamily: 'Georgia', fontSize: 28 },
  description: { flex: 1, color: Palette.muted, fontSize: 13, lineHeight: 19 },
  facts: { gap: 5, padding: 12, borderRadius: 6, backgroundColor: Palette.greenSoft },
  fact: { color: Palette.ink, fontSize: 12 },
  factStrong: { fontWeight: '800' },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: Palette.line },
  rowText: { flex: 1, color: Palette.ink, fontSize: 13, fontWeight: '700' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  kind: { color: Palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  muted: { color: Palette.muted, fontSize: 12 },
  footnote: { color: Palette.muted, fontSize: 10, lineHeight: 15, marginTop: 10 },
});
