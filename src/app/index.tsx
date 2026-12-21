import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AccountSheet } from '@/components/account-sheet';
import { ActionButton, AppHeader, Card } from '@/components/app-controls';
import { ListingCard } from '@/components/listing-card';
import { ListingEditor } from '@/components/listing-editor';
import { NotificationSheet } from '@/components/notification-sheet';
import { Palette } from '@/constants/community-theme';
import { getListingStatus, useCommunity, type Listing, type ListingKind, type NewListing } from '@/state/community-context';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'offer', label: 'Offers' },
  { id: 'wish', label: 'Wish list' },
  { id: 'completed', label: 'Completed' },
  { id: 'expired', label: 'Expired' },
] as const;

type Filter = typeof filters[number]['id'];

export default function ListingsScreen() {
  const {
    listings, groups, notifications, now, addListing, updateListing,
    completeListing, acceptNextResponse, reactivateListing, deleteListing, sendConnectionRequest,
  } = useCommunity();
  const [filter, setFilter] = useState<Filter>('all');
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Listing | undefined>();
  const [editorKey, setEditorKey] = useState(0);
  const [initialKind, setInitialKind] = useState<ListingKind>('offer');
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const mine = useMemo(() => listings.filter((listing) => listing.isMine), [listings]);
  const activeOffers = mine.filter((listing) => listing.kind === 'offer' && !['completed', 'expired'].includes(getListingStatus(listing, now))).length;
  const activeWishes = mine.filter((listing) => listing.kind === 'wish' && !['completed', 'expired'].includes(getListingStatus(listing, now))).length;
  const pendingCount = mine.filter((listing) => getListingStatus(listing, now) === 'pending').length;
  const visibleListings = mine.filter((listing) => {
    const status = getListingStatus(listing, now);
    if (filter === 'completed') return status === 'completed';
    if (filter === 'expired') return status === 'expired';
    if (filter === 'all') return status !== 'completed' && status !== 'expired';
    return listing.kind === filter && status !== 'completed' && status !== 'expired';
  });

  const matchingWishes = (offer: Listing) => listings.filter((listing) =>
    listing.kind === 'wish' && !listing.isMine && getListingStatus(listing, now) !== 'expired' && getListingStatus(listing, now) !== 'completed' && listing.id !== offer.id &&
    listing.groupIds.some((groupId) => offer.groupIds.includes(groupId)) &&
    listing.tags.some((tag) => offer.tags.includes(tag))
  );

  const openNew = (kind: ListingKind = 'offer') => {
    setEditorKey((current) => current + 1);
    setEditing(undefined);
    setInitialKind(kind);
    setEditorVisible(true);
  };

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
        <AppHeader
          title="Your listings"
          unreadCount={notifications.filter((notification) => !notification.read).length}
          onNotifications={() => setNotificationsVisible(true)}
          onProfile={() => setAccountVisible(true)}
          onSettings={() => setSettingsVisible(true)}
        />

        <View style={styles.metrics}>
          <Card style={[styles.metric, styles.metricGreen]}><Text style={styles.metricNumber}>{activeOffers}</Text><Text style={styles.metricLabel}>Active offers</Text></Card>
          <Card style={[styles.metric, styles.metricCoral]}><Text style={styles.metricNumber}>{activeWishes}</Text><Text style={styles.metricLabel}>Open wishes</Text></Card>
          <Card style={[styles.metric, styles.metricAmber]}><Text style={styles.metricNumber}>{pendingCount}</Text><Text style={styles.metricLabel}>With responses</Text></Card>
        </View>

        <View style={styles.filterBar}>
          <View style={styles.filters}>
            {filters.map((item) => <Pressable key={item.id} onPress={() => setFilter(item.id)} accessibilityRole="button" style={[styles.filterButton, filter === item.id && styles.filterSelected]}><Text style={[styles.filterText, filter === item.id && styles.filterTextSelected]}>{item.label}</Text></Pressable>)}
          </View>
          <ActionButton label="Add listing" icon="plus" onPress={() => openNew()} tone="dark" />
        </View>

        {savedNotice ? <Pressable onPress={() => setSavedNotice('')} style={styles.savedNotice}><Text style={styles.savedText}>{savedNotice}</Text><Text style={styles.dismissText}>Dismiss</Text></Pressable> : null}

        {visibleListings.map((listing) => (
          <View key={listing.id}>
            <ListingCard
              listing={listing}
              onEdit={() => { setEditorKey((current) => current + 1); setEditing(listing); setEditorVisible(true); }}
              onDelete={() => deleteListing(listing.id)}
              onComplete={() => listing.status === 'pending' ? acceptNextResponse(listing.id) : completeListing(listing.id)}
              onReactivate={() => reactivateListing(listing.id)}
            />
            {listing.kind === 'offer' && listing.status !== 'completed' && matchingWishes(listing).length > 0 && (
              <Card style={styles.matchCard}>
                <View style={styles.matchHeading}><Text style={styles.matchKicker}>TAG MATCH</Text><Text style={styles.matchTitle}>A wish in your group may fit</Text></View>
                {matchingWishes(listing).map((wish) => {
                  const groupName = groups.find((group) => group.id === wish.groupIds.find((id) => listing.groupIds.includes(id)))?.name ?? 'Your group';
                  return <View key={wish.id} style={styles.matchRow}>
                    <View style={styles.matchCopy}><Text style={styles.matchWish}>{wish.title}</Text><Text style={styles.matchMeta}>{wish.owner} · {groupName}</Text></View>
                    <ActionButton label="Send request" onPress={() => sendConnectionRequest(wish.id, listing.id)} tone="light" small icon="message" />
                  </View>;
                })}
              </Card>
            )}
          </View>
        ))}
        {!visibleListings.length && <Card style={styles.emptyCard}><Text style={styles.emptyTitle}>Nothing in this view yet</Text><Text style={styles.emptyBody}>Add an offer or a wish and choose which groups can see it.</Text><ActionButton label="Create a listing" icon="plus" onPress={() => openNew()} /></Card>}

        {filter !== 'completed' && <View style={styles.quickActions}><ActionButton label="Add a wish" tone="light" onPress={() => openNew('wish')} /><Text style={styles.quickNote}>Wish matches stay private to you, even when your request appears in a group feed.</Text></View>}
      </ScrollView>
      <ListingEditor key={editorKey} visible={editorVisible} onClose={() => { setEditorVisible(false); setEditing(undefined); }} editing={editing} initialKind={initialKind} onSave={saveListing} />
      <NotificationSheet visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
      <AccountSheet visible={accountVisible} onClose={() => setAccountVisible(false)} />
      <AccountSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} view="settings" />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { flexGrow: 1, backgroundColor: Palette.canvas, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, maxWidth: 1120, width: '100%', alignSelf: 'center' },
  metrics: { flexDirection: 'row', gap: 9, marginBottom: 20 },
  metric: { flex: 1, minWidth: 0, paddingVertical: 13, paddingHorizontal: 14 },
  metricGreen: { backgroundColor: Palette.greenSoft, borderColor: Palette.greenSoft },
  metricCoral: { backgroundColor: Palette.coralSoft, borderColor: Palette.coralSoft },
  metricAmber: { backgroundColor: Palette.amberSoft, borderColor: Palette.amberSoft },
  metricNumber: { color: Palette.ink, fontSize: 24, fontFamily: 'Georgia' },
  metricLabel: { color: Palette.muted, fontSize: 10, fontWeight: '700', marginTop: 2 },
  filterBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  filters: { flexDirection: 'row', padding: 3, borderRadius: 7, backgroundColor: '#e8e9e1', gap: 2 },
  filterButton: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 5 },
  filterSelected: { backgroundColor: Palette.paper },
  filterText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  filterTextSelected: { color: Palette.ink },
  savedNotice: { backgroundColor: Palette.greenSoft, borderRadius: 5, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between' },
  savedText: { color: Palette.green, fontWeight: '700', fontSize: 12 },
  dismissText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  matchCard: { marginTop: -3, marginBottom: 13, borderColor: Palette.amber, backgroundColor: '#fffaf0' },
  matchHeading: { marginBottom: 7 },
  matchKicker: { color: Palette.coral, fontWeight: '900', letterSpacing: 1, fontSize: 9 },
  matchTitle: { color: Palette.ink, fontWeight: '700', fontSize: 13, marginTop: 3 },
  matchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderTopColor: Palette.line, paddingTop: 9, marginTop: 8 },
  matchCopy: { flex: 1 },
  matchWish: { color: Palette.ink, fontSize: 12, fontWeight: '700' },
  matchMeta: { color: Palette.muted, fontSize: 10, marginTop: 3 },
  emptyCard: { alignItems: 'flex-start', gap: 9, paddingVertical: 24 },
  emptyTitle: { fontFamily: 'Georgia', fontSize: 20, color: Palette.ink },
  emptyBody: { color: Palette.muted, fontSize: 12, lineHeight: 18, marginBottom: 5 },
  quickActions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingTop: 5 },
  quickNote: { color: Palette.muted, fontSize: 11, flex: 1, minWidth: 180, lineHeight: 16 },
});
