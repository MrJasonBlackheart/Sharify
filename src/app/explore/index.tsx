import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type LayoutChangeEvent } from 'react-native';

import { ActionButton, AppHeader, Card, IconButton } from '@/components/app-controls';
import { GroupManagerSheet } from '@/components/group-manager-sheet';
import { ListingEditor } from '@/components/listing-editor';
import { ListingCard } from '@/components/listing-card';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { getListingStatus, useCommunity, type Listing, type NewListing } from '@/state/community-context';

const scopes = ['All', 'Offers', 'Requests', 'Yours'] as const;

const GRID_GAP = 14;

export default function ActivityScreen() {
  const {
    groups, listings, conversations, now, selectedGroupId, setSelectedGroupId, responsePositions,
    beginResponse, sendOfferMessage, displayName, addListing,
  } = useCommunity();
  const group = groups.find((item) => item.id === selectedGroupId);
  const label = (name: string) => (name === 'You' ? `${displayName} (you)` : name);
  const [groupManagerVisible, setGroupManagerVisible] = useState(false);
  const [connectingWish, setConnectingWish] = useState<Listing | null>(null);
  const [notice, setNotice] = useState('');
  const [gridWidth, setGridWidth] = useState(0);
  const columns = gridWidth >= 580 ? 2 : 1;
  const cellWidth = gridWidth ? (gridWidth - GRID_GAP * (columns - 1)) / columns : undefined;
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<typeof scopes[number]>('All');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editorKey, setEditorKey] = useState(0);

  const groupListings = useMemo(() => listings.filter((listing) =>
    !['completed', 'expired'].includes(getListingStatus(listing, now)) && (selectedGroupId === 'all' || listing.groupIds.includes(selectedGroupId))
  ), [listings, now, selectedGroupId]);

  const feed = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return groupListings.filter((listing) =>
      (scope === 'All' || (scope === 'Offers' && listing.kind === 'offer') || (scope === 'Requests' && listing.kind === 'wish') || (scope === 'Yours' && listing.isMine)) &&
      (!needle || [listing.title, listing.description, listing.owner, ...listing.tags].some((text) => text?.toLowerCase().includes(needle)))
    );
  }, [groupListings, query, scope]);

  const saveListing = (draft: NewListing) => {
    addListing(draft);
    setEditorVisible(false);
    setNotice('Your listing is live in the selected groups.');
  };

  const matchingOffers = connectingWish ? listings.filter((listing) =>
    listing.isMine && listing.kind === 'offer' && !['completed', 'expired'].includes(getListingStatus(listing, now)) &&
    listing.groupIds.some((groupId) => connectingWish.groupIds.includes(groupId)) &&
    listing.tags.some((tag) => connectingWish.tags.includes(tag))
  ) : [];

  const respond = (listing: Listing) => {
    const conversationId = beginResponse(listing.id);
    if (conversationId) router.navigate({ pathname: '/messages', params: { conversationId } });
  };

  const viewMessage = (listingId: string) => {
    const conversation = conversations.find((item) => item.listingId === listingId);
    if (conversation) router.navigate({ pathname: '/messages', params: { conversationId: conversation.id } });
  };

  const connect = (wish: Listing, offer: Listing) => {
    sendOfferMessage(wish.id, offer.id);
    setConnectingWish(null);
    setNotice('Message sent. Find it in Messages.');
  };

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
        <AppHeader title={navTitles.groups} action={<View style={styles.headerAction}><ActionButton label="Manage groups" icon="edit" onPress={() => setGroupManagerVisible(true)} tone="light" /></View>} />

        <View style={styles.groupSelectorRow}>
          <ScrollView horizontal style={styles.groupScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.groupChoices}>
            <Pressable onPress={() => setSelectedGroupId('all')} style={[styles.groupChoice, selectedGroupId === 'all' && styles.groupChoiceSelected]}><Text style={[styles.groupChoiceText, selectedGroupId === 'all' && styles.groupChoiceTextSelected]}>All</Text></Pressable>
            {groups.map((group) => <Pressable key={group.id} onPress={() => setSelectedGroupId(group.id)} style={[styles.groupChoice, selectedGroupId === group.id && styles.groupChoiceSelected]}><View style={[styles.groupDot, { backgroundColor: group.color }]} /><Text style={[styles.groupChoiceText, selectedGroupId === group.id && styles.groupChoiceTextSelected]}>{group.name}</Text></Pressable>)}
          </ScrollView>
        </View>

        <View style={styles.toolbar}>
          <View style={styles.searchWrap}>
            <View style={styles.searchBox}>
              <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor={Palette.muted} accessibilityLabel="Search listings" style={styles.search} />
              {!!query && <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} style={styles.clear}><Text style={styles.clearText}>×</Text></Pressable>}
            </View>
            <View>
              <IconButton label={`Filter: ${scope}`} icon="filter" onPress={() => setMenuOpen((open) => !open)} />
              {scope !== 'All' && <View pointerEvents="none" style={styles.filterDot} />}
              {menuOpen && <Pressable accessibilityLabel="Close filter menu" onPress={() => setMenuOpen(false)} style={styles.backdrop} />}
              {menuOpen && <View style={styles.menu}>
                {scopes.map((item) => <Pressable key={item} onPress={() => { setScope(item); setMenuOpen(false); }} accessibilityRole="menuitem" style={[styles.menuItem, scope === item && styles.menuItemSelected]}><Text style={[styles.menuText, scope === item && styles.menuTextSelected]}>{item}</Text></Pressable>)}
              </View>}
            </View>
          </View>
          <ActionButton label="Add listing" icon="plus" onPress={() => { setEditorKey((current) => current + 1); setEditorVisible(true); }} tone="dark" />
        </View>

        {group && (
          <View style={styles.facts}>
            <View style={styles.identity}>
              <View style={[styles.groupMark, { backgroundColor: group.color }]}><Text style={styles.groupInitial}>{group.name.slice(0, 1)}</Text></View>
              <Text style={styles.groupName}>{group.name}</Text>
            </View>
            <Text style={styles.description}>{group.description}</Text>
            <Text style={styles.fact}>Started by <Text style={styles.factStrong}>{label(group.creator)}</Text></Text>
            <Text style={styles.fact}>{group.members} {group.members === 1 ? 'member' : 'members'}{' · '}<Text onPress={() => router.navigate({ pathname: '/explore/members/[id]', params: { id: group.id } })} accessibilityRole="link" style={styles.seeAll}>See all</Text></Text>
            <Text style={styles.fact}>{group.canInvite ? 'Any member can invite' : 'Only the creator invites'}</Text>
            <Text style={styles.fact}>{groupListings.length} active {groupListings.length === 1 ? 'listing' : 'listings'}</Text>
          </View>
        )}

        {notice ? <Pressable onPress={() => setNotice('')} style={styles.notice}><Text style={styles.noticeText}>{notice}</Text><Text style={styles.dismiss}>x</Text></Pressable> : null}
        <View style={styles.grid} onLayout={(event: LayoutChangeEvent) => setGridWidth(Math.floor(event.nativeEvent.layout.width))}>
        {feed.map((listing) => (
          <View key={listing.id} style={{ width: cellWidth }}>
            <ListingCard
              listing={listing}
              readOnly
              onRespond={() => respond(listing)}
              queuedPosition={responsePositions[listing.id]}
              onViewMessage={() => viewMessage(listing.id)}
              onConnect={listing.kind === 'wish' && !listing.isMine ? () => setConnectingWish(listing) : undefined}
            />
          </View>
        ))}
        </View>
        {!feed.length && <Card style={styles.empty}><Text style={styles.emptyTitle}>A quiet group, for now</Text><Text style={styles.emptyCopy}>New offers and requests shared here will appear in this feed.</Text></Card>}
      </ScrollView>

      <ListingEditor key={editorKey} visible={editorVisible} onClose={() => setEditorVisible(false)} onSave={saveListing} />
      <GroupManagerSheet visible={groupManagerVisible} onClose={() => setGroupManagerVisible(false)} />

      <Modal visible={!!connectingWish} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setConnectingWish(null)}>
        <View style={styles.connectRoot}>
          <View style={styles.connectHeader}><View><Text style={styles.connectEyebrow}>PRIVATE CONNECTION</Text><Text style={styles.connectTitle}>Match an offer</Text></View><Pressable onPress={() => setConnectingWish(null)} accessibilityLabel="Close matching offers" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable></View>
          <ScrollView contentContainerStyle={styles.connectContent}>
            <Text style={styles.connectFor}>Request: {connectingWish?.title}</Text>
            <Text style={styles.connectHint}>Only your offers with an exact shared tag in one of the same groups are listed.</Text>
            {matchingOffers.map((offer) => <Card key={offer.id} style={styles.offerMatch}><View style={styles.offerMatchCopy}><Text style={styles.offerMatchTitle}>{offer.title}</Text><Text style={styles.offerMatchMeta}>{offer.tags.filter((tag) => connectingWish?.tags.includes(tag)).join(', ')}</Text></View><ActionButton label="Send request" onPress={() => connectingWish && connect(connectingWish, offer)} tone="dark" icon="message" /></Card>)}
            {!matchingOffers.length && <Card style={styles.empty}><Text style={styles.emptyTitle}>No matching offer yet</Text><Text style={styles.emptyCopy}>Create an offer and add one of this request’s tags in the same group to connect.</Text></Card>}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, maxWidth: 1120, width: '100%', alignSelf: 'center' },
  groupSelectorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  groupScroll: { flex: 1, minWidth: 0 },
  groupChoices: { flexDirection: 'row', gap: 7, paddingBottom: 4 },
  groupChoice: { minHeight: 37, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, borderRadius: 5 },
  groupChoiceSelected: { backgroundColor: Palette.ink, borderColor: Palette.ink },
  groupDot: { width: 8, height: 8, borderRadius: 4 },
  groupChoiceText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  groupChoiceTextSelected: { color: Palette.white },
  headerAction: { flexShrink: 0 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12, zIndex: 5 },
  searchWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 420 },
  searchBox: { flex: 1, justifyContent: 'center' },
  clear: { position: 'absolute', right: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  clearText: { color: Palette.muted, fontSize: 18, lineHeight: 20, fontWeight: '700' },
  filterDot: { position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: 5, backgroundColor: Palette.coral, borderWidth: 1, borderColor: Palette.canvas },
  backdrop: { position: 'absolute', top: -3000, left: -3000, right: -3000, bottom: -3000, zIndex: 5 },
  search: { minHeight: 38, paddingHorizontal: 12, paddingRight: 32, borderRadius: 6, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, color: Palette.ink, fontSize: 12 },
  menu: { position: 'absolute', top: 44, left: 0, minWidth: 130, padding: 4, borderRadius: 6, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, zIndex: 10 },
  menuItem: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 4 },
  menuItemSelected: { backgroundColor: Palette.greenSoft },
  menuText: { color: Palette.ink, fontSize: 12 },
  menuTextSelected: { fontWeight: '800' },
  groupName: { flex: 1, color: Palette.ink, fontFamily: 'Georgia', fontSize: 22 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  groupMark: { width: 45, height: 45, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  groupInitial: { color: Palette.white, fontFamily: 'Georgia', fontSize: 22 },
  description: { color: Palette.muted, fontSize: 13, lineHeight: 19 },
  facts: { gap: 6, padding: 14, borderRadius: 6, backgroundColor: Palette.greenSoft, marginBottom: 12 },
  fact: { color: Palette.ink, fontSize: 12 },
  factStrong: { fontWeight: '800' },
  seeAll: { color: Palette.green, fontWeight: '800', textDecorationLine: 'underline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GRID_GAP, alignItems: 'flex-start' },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 11, backgroundColor: Palette.greenSoft, borderRadius: 5, marginBottom: 8 },
  noticeText: { flex: 1, color: Palette.green, fontWeight: '700', fontSize: 11, lineHeight: 16 },
  dismiss: { color: Palette.muted, fontWeight: '800' },
  empty: { alignItems: 'flex-start', gap: 7, paddingVertical: 22 },
  emptyTitle: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 20 },
  emptyCopy: { color: Palette.muted, fontSize: 12, lineHeight: 18 },
  connectRoot: { flex: 1, backgroundColor: Palette.canvas },
  connectHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  connectEyebrow: { color: Palette.coral, fontWeight: '800', letterSpacing: 1.4, fontSize: 10, marginBottom: 3 },
  connectTitle: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  connectContent: { padding: 22, gap: 10, maxWidth: 760, width: '100%', alignSelf: 'center' },
  connectFor: { color: Palette.ink, fontSize: 14, fontWeight: '800' },
  connectHint: { color: Palette.muted, fontSize: 12, lineHeight: 18, marginBottom: 3 },
  offerMatch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 9 },
  offerMatchCopy: { flex: 1 },
  offerMatchTitle: { color: Palette.ink, fontSize: 13, fontWeight: '800' },
  offerMatchMeta: { color: Palette.green, fontSize: 10, marginTop: 4 },
});
