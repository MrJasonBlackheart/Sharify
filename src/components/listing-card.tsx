import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ActionButton, Card, StatusLabel, Tag } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { getListingStatus, useCommunity, type Listing } from '@/state/community-context';

const offerLabel = { give: 'Give away', lend: 'Lend', swap: 'Swap', service: 'Service / resource' } as const;

export function ListingCard({ listing, onEdit, onDelete, onComplete, onReactivate, onRespond, onConnect, queuedPosition, readOnly = false }: {
  listing: Listing;
  onEdit?: () => void;
  onDelete?: () => void;
  onComplete?: () => void;
  onReactivate?: () => void;
  onRespond?: () => void;
  onConnect?: () => void;
  queuedPosition?: number;
  readOnly?: boolean;
}) {
  const { groups, now } = useCommunity();
  const status = getListingStatus(listing, now);
  const groupNames = listing.groupIds.map((id) => groups.find((group) => group.id === id)?.name).filter(Boolean).join(', ');

  return (
    <Card style={styles.card}>
      <View style={styles.content}>
        <View style={styles.topline}>
          <View style={[styles.kindLabel, listing.kind === 'wish' ? styles.wishKind : styles.offerKind]}>
            <Text style={[styles.kindText, listing.kind === 'wish' ? styles.wishText : styles.offerText]}>{listing.kind === 'wish' ? 'WISH' : offerLabel[listing.offerType ?? 'give'].toUpperCase()}</Text>
          </View>
          <StatusLabel status={status} />
        </View>
        <Text style={styles.title}>{listing.title}</Text>
        {!!listing.description && <Text style={styles.description}>{listing.description}</Text>}
        {!!listing.photoUri && <Image source={{ uri: listing.photoUri }} style={styles.photo} contentFit="cover" />}
        {!!listing.tradeFor && <Text style={styles.tradeFor}>Would trade for: {listing.tradeFor}</Text>}
        {listing.openToOffers && <Text style={styles.tradeFor}>Open to trade offers</Text>}
        {!!listing.returnBy && <Text style={styles.detailNote}>Suggested return: {listing.returnBy}</Text>}
        {!!listing.useBy && <Text style={styles.detailNote}>Use by: {listing.useBy}</Text>}
        {!!listing.allergens && <Text style={styles.detailNote}>Food notes: {listing.allergens}</Text>}
        <View style={styles.tagList}>{listing.tags.map((tag) => <Tag key={tag} color={listing.kind === 'wish' ? 'coral' : 'green'}>{tag}</Tag>)}</View>
        <View style={styles.metaRow}>
          <Text style={styles.metaText} numberOfLines={1}>{groupNames || 'Private group'}</Text>
          {listing.kind === 'offer' && <Text style={styles.metaText}>{listing.quantity} {listing.quantity === 1 ? 'recipient' : 'recipients'}</Text>}
          {!!listing.acceptedCount && <Text style={styles.metaText}>{listing.acceptedCount}/{listing.quantity} accepted</Text>}
          {listing.expires && <Text style={styles.metaText}>Until {listing.expires}</Text>}
          {!listing.expires && listing.kind === 'offer' && <Text style={styles.metaText}>No expiry</Text>}
        </View>

        {listing.isMine && !readOnly && !!listing.responders?.length && listing.status !== 'completed' && (
          <View style={styles.queue}>
            <Text style={styles.queueTitle}>Response order</Text>
            {listing.responders.map((person, index) => <Text key={`${listing.id}-${index}`} style={styles.queuePerson}>{index + 1}. {person}{index < (listing.acceptedCount ?? 0) ? ' · accepted' : ''}</Text>)}
          </View>
        )}
        {!!queuedPosition && <View style={styles.yourPosition}><Text style={styles.positionText}>You are #{queuedPosition} in line</Text></View>}

        <View style={styles.footer}>
          <Text style={styles.owner}>Posted by {listing.isMine ? 'you' : listing.owner}</Text>
          <View style={styles.actions}>
            {listing.isMine && !readOnly ? <>
              {status === 'completed' || status === 'expired' ? <ActionButton label="Reactivate" onPress={onReactivate ?? (() => {})} tone="light" small icon="refresh" /> : <>
                <ActionButton label={status === 'pending' ? 'Accept next' : listing.kind === 'wish' ? 'Mark fulfilled' : 'Mark completed'} onPress={onComplete ?? (() => {})} tone="light" small icon="check" disabled={status === 'pending' && !listing.responders?.length} />
                <ActionButton label="Edit" onPress={onEdit ?? (() => {})} tone="light" small icon="edit" />
              </>}
              <Pressable onPress={onDelete} accessibilityRole="button" accessibilityLabel="Delete listing" style={styles.deleteButton}><Text style={styles.deleteText}>Delete</Text></Pressable>
            </> : !listing.isMine && listing.kind === 'offer' ? <ActionButton label={queuedPosition ? 'In line' : 'Respond'} onPress={onRespond ?? (() => {})} tone="dark" small icon="message" disabled={!!queuedPosition || listing.status === 'completed'} /> : !listing.isMine && onConnect ? <ActionButton label="Connect an offer" onPress={onConnect} tone="dark" small icon="message" /> : null}
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 11 },
  content: { minWidth: 0 },
  topline: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 },
  kindLabel: { borderRadius: 4, paddingHorizontal: 7, paddingVertical: 4 },
  wishKind: { backgroundColor: Palette.coralSoft },
  offerKind: { backgroundColor: Palette.greenSoft },
  kindText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  wishText: { color: Palette.coral },
  offerText: { color: Palette.green },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 19, lineHeight: 25 },
  description: { color: Palette.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  photo: { width: '100%', maxWidth: 390, height: 170, borderRadius: 5, marginTop: 11, backgroundColor: Palette.line },
  tradeFor: { color: Palette.green, fontSize: 12, fontWeight: '700', marginTop: 7 },
  detailNote: { color: Palette.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  tagList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 11 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 11, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: Palette.line },
  metaText: { color: Palette.muted, fontSize: 10, fontWeight: '600' },
  queue: { backgroundColor: Palette.amberSoft, padding: 10, borderRadius: 5, marginTop: 11, flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' },
  queueTitle: { color: Palette.ink, fontSize: 10, fontWeight: '900', marginRight: 2 },
  queuePerson: { color: Palette.ink, fontSize: 11 },
  yourPosition: { backgroundColor: Palette.blueSoft, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 5, marginTop: 10, alignSelf: 'flex-start' },
  positionText: { color: Palette.blue, fontSize: 11, fontWeight: '800' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  owner: { color: Palette.muted, fontSize: 10, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  deleteButton: { paddingHorizontal: 8, paddingVertical: 7 },
  deleteText: { color: Palette.coral, fontSize: 11, fontWeight: '800' },
});
