import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Palette } from '@/constants/community-theme';
import { getListingStatus, useCommunity, type Listing } from '@/state/community-context';

export function PossibleMatches({ offer }: { offer: Listing }) {
  const { listings, groups, conversations, now } = useCommunity();
  if (offer.kind !== 'offer' || !offer.isMine || ['completed', 'expired'].includes(getListingStatus(offer, now))) return null;

  const wishes = listings.filter((listing) =>
    listing.kind === 'wish' && !listing.isMine && !['completed', 'expired'].includes(getListingStatus(listing, now)) &&
    listing.groupIds.some((groupId) => offer.groupIds.includes(groupId)) &&
    listing.tags.some((tag) => offer.tags.includes(tag))
  );
  if (!wishes.length) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.kicker}>POSSIBLE MATCH</Text>
      {wishes.map((wish) => {
        const groupId = wish.groupIds.find((id) => offer.groupIds.includes(id));
        const groupName = groups.find((group) => group.id === groupId)?.name;
        const replied = conversations.some((conversation) => conversation.person === wish.owner && conversation.subject === `${offer.title} → ${wish.title}`);
        return (
          <Pressable key={wish.id} onPress={() => router.navigate({ pathname: '/explore/listing/[id]', params: { id: wish.id } })} accessibilityRole="link" accessibilityLabel={`View request ${wish.title}`} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.wish}>{wish.title}</Text>
              {replied && <Text style={styles.replied}>Replied</Text>}
            </View>
            <Text style={styles.meta}>{wish.owner}{groupName ? ` · ${groupName}` : ''}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 12, gap: 6 },
  kicker: { color: Palette.coral, fontWeight: '900', letterSpacing: 1, fontSize: 9 },
  card: { padding: 12, borderRadius: 6, borderWidth: 1, borderColor: Palette.amber, backgroundColor: '#fffaf0' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  wish: { flex: 1, color: Palette.ink, fontSize: 12, fontWeight: '700' },
  replied: { color: Palette.green, backgroundColor: Palette.greenSoft, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 3, fontSize: 9, fontWeight: '900', overflow: 'hidden' },
  meta: { color: Palette.muted, fontSize: 10, marginTop: 3 },
});
