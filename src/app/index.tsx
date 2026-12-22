import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import { ActionButton, AppHeader, Card } from '@/components/app-controls';
import { GroupLink } from '@/components/group-link';
import { PersonLink } from '@/components/person-link';
import { ListingCard } from '@/components/listing-card';
import { ListingEditor } from '@/components/listing-editor';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { getListingStatus, useCommunity, type Listing, type ListingKind, type NewListing } from '@/state/community-context';

const GRID_GAP = 14;

const filters = [
  { id: 'all', label: 'All' },
  { id: 'offer', label: 'Offers' },
  { id: 'wish', label: 'Requests' },
  { id: 'completed', label: 'Completed' },
] as const;

type Filter = typeof filters[number]['id'];

export default function ListingsScreen() {
  const {
    listings, now, addListing, updateListing,
    completeListing, acceptNextResponse, reactivateListing, deleteListing, sendOfferMessage,
  } = useCommunity();
  const [filter, setFilter] = useState<Filter>('all');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Listing | undefined>();
  const [editorKey, setEditorKey] = useState(0);
  const [initialKind, setInitialKind] = useState<ListingKind>('offer');
  const [gridWidth, setGridWidth] = useState(0);
  const [savedNotice, setSavedNotice] = useState('');

  const mine = useMemo(() => listings.filter((listing) => listing.isMine), [listings]);
  const visibleListings = mine.filter((listing) => {
    const status = getListingStatus(listing, now);
    if (filter === 'completed') return status === 'completed' || status === 'expired';
    if (filter === 'all') return status !== 'completed' && status !== 'expired';
    return listing.kind === filter && status !== 'completed' && status !== 'expired';
  });

  const matchingWishes = (offer: Listing) => listings.filter((listing) =>
    listing.kind === 'wish' && !listing.isMine && getListingStatus(listing, now) !== 'expired' && getListingStatus(listing, now) !== 'completed' && listing.id !== offer.id &&
    listing.groupIds.some((groupId) => offer.groupIds.includes(groupId)) &&
    listing.tags.some((tag) => offer.tags.includes(tag))
  );

  const openNew = (kind: ListingKind = filter === 'wish' ? 'wish' : 'offer') => {
    setEditorKey((current) => current + 1);
    setEditing(undefined);
    setInitialKind(kind);
    setEditorVisible(true);
  };

  const deleteListing_ = (id: string) => {
    deleteListing(id);
    setEditorVisible(false);
    setEditing(undefined);
    setSavedNotice('Your listing was deleted.');
  };

  const columns = gridWidth >= 900 ? 3 : gridWidth >= 580 ? 2 : 1;
  const cellWidth = gridWidth ? (gridWidth - GRID_GAP * (columns - 1)) / columns : undefined;
  const onGridLayout = (event: LayoutChangeEvent) => setGridWidth(Math.floor(event.nativeEvent.layout.width));

  const saveListing = (draft: NewListing, id?: string) => {
    if (id) updateListing(id, draft);
    else addListing(draft);
    setEditorVisible(false);
    setEditing(undefined);
    setSavedNotice(id ? 'Your changes are saved.' : 'Your listing is live in the selected groups.');
  };

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
        <AppHeader title={navTitles.listings} />

        <View style={styles.filterBar}>
          <View style={styles.filters}>
            {filters.map((item) => <Pressable key={item.id} onPress={() => setFilter(item.id)} accessibilityRole="button" style={[styles.filterButton, filter === item.id && styles.filterSelected]}><Text style={[styles.filterText, filter === item.id && styles.filterTextSelected]}>{item.label}</Text></Pressable>)}
          </View>
          <ActionButton label="Add listing" icon="plus" onPress={() => openNew()} tone="dark" />
        </View>

        {savedNotice ? <Pressable onPress={() => setSavedNotice('')} style={styles.savedNotice}><Text style={styles.savedText}>{savedNotice}</Text><Text style={styles.dismissText}>Dismiss</Text></Pressable> : null}

        <View style={styles.grid} onLayout={onGridLayout}>
        {visibleListings.map((listing) => (
          <View key={listing.id} style={{ width: cellWidth }}>
            <ListingCard
              listing={listing}
              onEdit={() => { setEditorKey((current) => current + 1); setEditing(listing); setEditorVisible(true); }}
              onComplete={() => listing.status === 'pending' ? acceptNextResponse(listing.id) : completeListing(listing.id)}
              onReactivate={() => reactivateListing(listing.id)}
            >
            {listing.kind === 'offer' && !['completed', 'expired'].includes(getListingStatus(listing, now)) && matchingWishes(listing).length > 0 && (
              <View style={styles.matchCard}>
                <View style={styles.matchHeading}><Text style={styles.matchKicker}>TAG MATCH</Text><Text style={styles.matchTitle}>A request in your group may fit</Text></View>
                {matchingWishes(listing).map((wish) => {
                  const groupId = wish.groupIds.find((id) => listing.groupIds.includes(id));
                  return <View key={wish.id} style={styles.matchRow}>
                    <View style={styles.matchCopy}><Text style={styles.matchWish}>{wish.title}</Text><View style={styles.inline}><PersonLink name={wish.owner} style={styles.matchMeta} /><Text style={styles.matchMeta}> · </Text><GroupLink id={groupId} style={styles.matchMeta} /></View></View>
                    <ActionButton label="Send message" onPress={() => sendOfferMessage(wish.id, listing.id)} tone="light" small icon="message" />
                  </View>;
                })}
              </View>
            )}
            </ListingCard>
          </View>
        ))}
        </View>
        {!visibleListings.length && <Card style={styles.emptyCard}><Text style={styles.emptyTitle}>Nothing in this view yet</Text><Text style={styles.emptyBody}>Add an offer or a request and choose which groups can see it.</Text><ActionButton label="Create a listing" icon="plus" onPress={() => openNew()} /></Card>}

      </ScrollView>
      <ListingEditor key={editorKey} visible={editorVisible} onClose={() => { setEditorVisible(false); setEditing(undefined); }} editing={editing} initialKind={initialKind} onSave={saveListing} onDelete={deleteListing_} />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { flexGrow: 1, backgroundColor: Palette.canvas, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, maxWidth: 1120, width: '100%', alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GRID_GAP, alignItems: 'flex-start' },
  filterBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  filters: { flexDirection: 'row', padding: 3, borderRadius: 7, backgroundColor: '#e8e9e1', gap: 2 },
  filterButton: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 5 },
  filterSelected: { backgroundColor: Palette.paper },
  filterText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  filterTextSelected: { color: Palette.ink },
  savedNotice: { backgroundColor: Palette.greenSoft, borderRadius: 5, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between' },
  savedText: { color: Palette.green, fontWeight: '700', fontSize: 12 },
  dismissText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  matchCard: { marginTop: 12, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: Palette.amber, backgroundColor: '#fffaf0' },
  matchHeading: { marginBottom: 7 },
  matchKicker: { color: Palette.coral, fontWeight: '900', letterSpacing: 1, fontSize: 9 },
  matchTitle: { color: Palette.ink, fontWeight: '700', fontSize: 13, marginTop: 3 },
  matchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderTopColor: Palette.line, paddingTop: 9, marginTop: 8 },
  matchCopy: { flex: 1 },
  matchWish: { color: Palette.ink, fontSize: 12, fontWeight: '700' },
  inline: { flexDirection: 'row', flexWrap: 'wrap' },
  matchMeta: { color: Palette.muted, fontSize: 10, marginTop: 3 },
  emptyCard: { alignItems: 'flex-start', gap: 9, paddingVertical: 24 },
  emptyTitle: { fontFamily: 'Georgia', fontSize: 20, color: Palette.ink },
  emptyBody: { color: Palette.muted, fontSize: 12, lineHeight: 18, marginBottom: 5 },
});
