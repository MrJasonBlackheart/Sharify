import { Image } from 'expo-image';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, Card, StatusLabel, Tag } from '@/components/app-controls';
import { useAppSheets } from '@/components/app-sheets';
import { PersonLink } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { formatExpiry, getListingStatus, useCommunity, type Listing } from '@/state/community-context';

// Deterministic: roughly 75% of listings get an image placeholder.
const hasImagePlaceholder = (id: string) => id !== 'offer-soup' && [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4 !== 0;

const offerLabel = { give: 'Giving away', lend: 'Lending', swap: 'Swap', service: 'Service / resource' } as const;

export function ListingCard({ listing, onEdit, onComplete, onReactivate, onRespond, onViewMessage, onConnect, queuedPosition, readOnly = false, showOwnPoster = false, isNew = false, children }: {
  listing: Listing;
  onEdit?: () => void;
  onComplete?: () => void;
  onReactivate?: () => void;
  onRespond?: () => void;
  onViewMessage?: () => void;
  onConnect?: () => void;
  queuedPosition?: number;
  readOnly?: boolean;
  showOwnPoster?: boolean;
  isNew?: boolean;
  children?: ReactNode;
}) {
  const { groups, now, conversations, startConversation } = useCommunity();
  const status = getListingStatus(listing, now);
  const { openGroup } = useAppSheets();
  const sharedGroups = listing.groupIds.flatMap((id) => groups.find((group) => group.id === id) ?? []);

  const conversationWith = (person: string) => conversations.find((item) => item.person === person);
  const hasReplied = (person: string) => !!conversationWith(person)?.messages.some((message) => message.mine);
  const openResponder = (person: string) => {
    const conversationId = conversationWith(person)?.id ?? startConversation(person, sharedGroups[0]?.name ?? 'Shared group');
    if (conversationId) router.navigate({ pathname: '/messages', params: { conversationId } });
  };

  const showsImage = listing.kind !== 'wish' && (!!listing.image || hasImagePlaceholder(listing.id));

  return (
    <Card style={styles.card}>
      <View style={styles.content}>
        <View style={[styles.topline, showsImage && styles.toplineWithImage]}>
          <View style={[styles.kindLabel, listing.kind === 'wish' ? styles.wishKind : styles.offerKind]}>
            <Text style={[styles.kindText, listing.kind === 'wish' ? styles.wishText : styles.offerText]}>{listing.kind === 'wish' ? 'REQUEST' : offerLabel[listing.offerType ?? 'give'].toUpperCase()}</Text>
          </View>
          {!!listing.expiresAt && status !== 'completed' && <Text style={styles.metaText}>{formatExpiry(listing.expiresAt, now)}</Text>}
          <StatusLabel status={status} />
          {isNew && <View style={styles.newBadge}><Text style={styles.newBadgeText}>NEW</Text></View>}
        </View>
        <View style={styles.mainRow}>
          {listing.kind !== 'wish' && (listing.image
            ? <Image source={listing.image} style={styles.cardImage} contentFit="cover" />
            : hasImagePlaceholder(listing.id) && <View style={styles.imagePlaceholder} />)}
          <View style={styles.textColumn}>
            <Text style={styles.title}>{listing.title}</Text>
            {listing.isMine && showOwnPoster && <View style={styles.posterRow}><Text style={styles.owner}>Posted by</Text><Text style={styles.ownerLink}>You</Text></View>}
            {!listing.isMine && <View style={styles.posterRow}><Text style={styles.owner}>Posted by</Text><PersonLink name={listing.owner} style={styles.ownerLink} /></View>}
            {!!listing.description && <Text style={styles.description}>{listing.description}</Text>}
            <View style={styles.tagList}>{listing.tags.map((tag) => <Tag small key={tag} color={listing.kind === 'wish' ? 'coral' : 'green'}>{tag}</Tag>)}</View>
          </View>
        </View>
        {!!listing.photoUri && listing.kind !== 'wish' && <Image source={{ uri: listing.photoUri }} style={styles.photo} contentFit="cover" />}
        {!!listing.tradeFor && <Text style={styles.tradeFor}>Would trade for: {listing.tradeFor}</Text>}
        {listing.openToOffers && <Text style={styles.tradeFor}>Open to trade offers</Text>}
        {!!listing.returnBy && <Text style={styles.detailNote}>Suggested return: {listing.returnBy}</Text>}
        {!!listing.useBy && <Text style={styles.detailNote}>Use by: {listing.useBy}</Text>}
        {!!listing.allergens && <Text style={styles.detailNote}>Food notes: {listing.allergens}</Text>}
        <View style={styles.metaRow}>
          <View style={styles.sharedWith}>
            <Text style={styles.metaText}>Shared with:</Text>
            {sharedGroups.length ? sharedGroups.map((group, index) => (
              <Pressable key={group.id} onPress={() => openGroup(group.id)} accessibilityRole="link" accessibilityLabel={`View ${group.name} group`}>
                <Text style={styles.groupLink}>{group.name}{index < sharedGroups.length - 1 ? ',' : ''}</Text>
              </Pressable>
            )) : <Text style={styles.metaText}>Private group</Text>}
          </View>
          {!!listing.acceptedCount && <Text style={styles.metaText}>{listing.acceptedCount}/{listing.quantity} accepted</Text>}
          {!listing.isMine && <View style={styles.respond}><ActionButton
              label="Respond"
              onPress={(queuedPosition ? onViewMessage : listing.kind === 'offer' ? onRespond : onConnect) ?? (() => {})}
              tone="light" icon="message"
              disabled={!queuedPosition && (status === 'completed' || status === 'expired')}
            /></View>}
        </View>

        {!!queuedPosition && <View style={styles.yourPosition}><Text style={styles.positionText}>You are #{queuedPosition} in line</Text></View>}

        {listing.isMine && !readOnly && <View style={styles.footer}>
          <View style={styles.actions}>
            {listing.isMine && !readOnly ? <>
              {status === 'completed' || status === 'expired' ? <ActionButton label="Reactivate" onPress={onReactivate ?? (() => {})} tone="light" icon="refresh" /> : (
                <ActionButton label="Remove" onPress={onComplete ?? (() => {})} tone="light" icon="check" />
              )}
              <ActionButton label="Edit" onPress={onEdit ?? (() => {})} tone="light" icon="edit" />
            </> : null}
          </View>
        </View>}
        {listing.isMine && !readOnly && !!listing.responders?.length && listing.status !== 'completed' && (
          <View style={styles.queue}>
            <Text style={styles.queueTitle}>Responses</Text>
            {listing.responders.map((person, index) => <View key={`${listing.id}-${index}`} style={styles.ownerRow}><Text style={styles.queuePerson}>{index + 1}.</Text><Pressable onPress={() => openResponder(person)} accessibilityRole="link" accessibilityLabel={`Open message from ${person}`}><Text style={styles.responderLink}>{person}</Text></Pressable>{hasReplied(person) && <Text style={styles.replied}>Replied</Text>}{index < (listing.acceptedCount ?? 0) && <Text style={styles.queuePerson}>· accepted</Text>}</View>)}
          </View>
        )}
      </View>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 11 },
  cardImage: { width: '40%', aspectRatio: 1, borderRadius: 6 },
  imagePlaceholder: { width: '40%', aspectRatio: 1, borderRadius: 6, backgroundColor: '#e9e9e6' },
  mainRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 17 },
  textColumn: { flex: 1, minWidth: 0 },
  content: { minWidth: 0 },
  toplineWithImage: { marginBottom: 18 },
  newBadge: { marginLeft: 'auto', backgroundColor: Palette.green, borderRadius: 999, paddingHorizontal: 7, paddingVertical: 2 },
  newBadgeText: { color: Palette.white, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  topline: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 },
  kindLabel: { borderRadius: 999, paddingHorizontal: 7, paddingVertical: 4 },
  wishKind: { backgroundColor: Palette.coralSoft },
  offerKind: { backgroundColor: Palette.greenSoft },
  kindText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  wishText: { color: Palette.coral },
  offerText: { color: Palette.green },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 19, lineHeight: 25 },
  description: { color: Palette.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  photo: { width: '50%', aspectRatio: 1, borderRadius: 5, marginTop: 11, backgroundColor: Palette.line },
  tradeFor: { color: Palette.green, fontSize: 12, fontWeight: '700', marginTop: 7 },
  detailNote: { color: Palette.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  tagList: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 20 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 11, marginTop: 17, paddingTop: 17, borderTopWidth: 1, borderTopColor: Palette.line },
  metaText: { color: Palette.muted, fontSize: 10, fontWeight: '600' },
  queue: { backgroundColor: Palette.amberSoft, padding: 10, borderRadius: 5, marginTop: 11, flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  queueTitle: { color: Palette.ink, fontSize: 10, fontWeight: '900', marginRight: 2 },
  responderLink: { color: Palette.green, fontSize: 11, fontWeight: '800', textDecorationLine: 'underline' },
  replied: { color: Palette.green, backgroundColor: Palette.greenSoft, borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2, fontSize: 9, fontWeight: '900', overflow: 'hidden' },
  queuePerson: { color: Palette.ink, fontSize: 11 },
  yourPosition: { backgroundColor: Palette.blueSoft, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 5, marginTop: 10, alignSelf: 'flex-start' },
  positionText: { color: Palette.blue, fontSize: 11, fontWeight: '800' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  owner: { color: Palette.muted, fontSize: 10, fontWeight: '600' },
  posterRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4, marginBottom: 10 },
  respond: { marginLeft: 'auto' },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ownerLink: { color: Palette.green, fontSize: 10, fontWeight: '800' },
  sharedWith: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 },
  groupLink: { color: Palette.green, fontSize: 10, fontWeight: '800', textDecorationLine: 'underline' },
  actions: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
});
