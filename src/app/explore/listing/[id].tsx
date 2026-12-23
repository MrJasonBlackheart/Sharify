import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { AppHeader } from '@/components/app-controls';
import { ListingCard } from '@/components/listing-card';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { getListingStatus, useCommunity } from '@/state/community-context';

export default function ListingPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, conversations, responsePositions, beginResponse, sendOfferMessage, now } = useCommunity();
  const [notice, setNotice] = useState('');
  const listing = listings.find((item) => item.id === id);

  const openMessage = (conversationId?: string) => {
    if (conversationId) router.navigate({ pathname: '/messages', params: { conversationId } });
  };

  // A request has no queue: Respond sends your first matching offer as a message.
  const respondToWish = () => {
    const wish = listing;
    const offer = wish && listings.find((item) => item.isMine && item.kind === 'offer' && getListingStatus(item, now) !== 'completed' && getListingStatus(item, now) !== 'expired' &&
      item.groupIds.some((groupId) => wish.groupIds.includes(groupId)) && item.tags.some((tag) => wish.tags.includes(tag)));
    if (!wish || !offer) {
      setNotice('You have no offer with a matching tag in this group yet.');
      return;
    }
    sendOfferMessage(wish.id, offer.id);
    router.navigate('/messages');
  };

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
      <AppHeader title="Listing" />
      <Pressable onPress={() => router.navigate('/explore')} accessibilityRole="link" style={styles.back}>
        <Text style={styles.backText}>← {navTitles.groups}</Text>
      </Pressable>
      {!listing && <Text style={styles.muted}>This listing is no longer available.</Text>}
      {!!notice && <Text style={styles.muted}>{notice}</Text>}
      {listing && (
        <ListingCard
          listing={listing}
          readOnly
          onRespond={() => openMessage(beginResponse(listing.id))}
          onConnect={respondToWish}
          queuedPosition={responsePositions[listing.id]}
          onViewMessage={() => openMessage(conversations.find((item) => item.listingId === listing.id)?.id)}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, gap: 8, maxWidth: 760, width: '100%', alignSelf: 'center' },
  back: { alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { color: Palette.green, fontSize: 12, fontWeight: '800' },
  muted: { color: Palette.muted, fontSize: 12 },
});
