import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton, AppHeader, Card } from '@/components/app-controls';
import { useAppSheets } from '@/components/app-sheets';
import { GroupManagerSheet } from '@/components/group-manager-sheet';
import { ListingEditor } from '@/components/listing-editor';
import { PossibleMatches } from '@/components/possible-matches';
import { Masonry } from '@/components/masonry';
import { ListingCard } from '@/components/listing-card';
import { SearchFilter, matchesSearch, sortListings, type ListingScope, type ListingSort } from '@/components/search-filter';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { getListingStatus, useCommunity, type Listing, type NewListing } from '@/state/community-context';



export default function ActivityScreen() {
  const {
    groups, listings, conversations, now, selectedGroupId, setSelectedGroupId, responsePositions,
    beginResponse, sendOfferMessage, displayName, addListing, viewGroup, newListingIds,
  } = useCommunity();
  const { openMembers } = useAppSheets();
  const group = groups.find((item) => item.id === selectedGroupId);
  const label = (name: string) => (name === 'You' ? `${displayName} (you)` : name);
  const [groupManagerVisible, setGroupManagerVisible] = useState(false);
  const [connectingWish, setConnectingWish] = useState<Listing | null>(null);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<ListingScope>('All');
  const [sort, setSort] = useState<ListingSort>('Newest');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editorKey, setEditorKey] = useState(0);

  const groupListings = useMemo(() => listings.filter((listing) =>
    !['completed', 'expired'].includes(getListingStatus(listing, now)) && (selectedGroupId === 'all' || listing.groupIds.includes(selectedGroupId))
  ), [listings, now, selectedGroupId]);

  const feed = useMemo(() => {
    return sortListings(groupListings.filter((listing) => matchesSearch(listing, query, scope, scope === 'New' ? newListingIds(selectedGroupId) : undefined)), sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupListings, query, scope, sort, selectedGroupId, listings]);

  const newIds = newListingIds(selectedGroupId);
  const lastViewed = useRef<string | null>(null);
  useEffect(() => {
    if (selectedGroupId === 'all') {
      lastViewed.current = null;
      return;
    }
    viewGroup(selectedGroupId, lastViewed.current !== selectedGroupId);
    lastViewed.current = selectedGroupId;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGroupId, listings]);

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
            {groups.map((group) => <Pressable key={group.id} onPress={() => setSelectedGroupId(group.id)} style={[styles.groupChoice, selectedGroupId === group.id && styles.groupChoiceSelected]}><Text style={[styles.groupChoiceText, selectedGroupId === group.id && styles.groupChoiceTextSelected]}>{group.name}</Text></Pressable>)}
          </ScrollView>
        </View>

        <View style={styles.toolbar}>
          <SearchFilter query={query} onQueryChange={setQuery} scope={scope} onScopeChange={setScope} sort={sort} onSortChange={setSort} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} />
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
            <Text style={styles.fact}>{group.members} {group.members === 1 ? 'member' : 'members'}{' · '}<Text onPress={() => openMembers(group.id)} accessibilityRole="link" style={styles.seeAll}>See all</Text></Text>
            <Text style={styles.fact}>{group.canInvite ? 'Any member can invite' : 'Only the creator invites'}</Text>
            <Text style={styles.fact}>{groupListings.length} active {groupListings.length === 1 ? 'listing' : 'listings'}</Text>
          </View>
        )}

        {notice ? <Pressable onPress={() => setNotice('')} style={styles.notice}><Text style={styles.noticeText}>{notice}</Text><Text style={styles.dismiss}>x</Text></Pressable> : null}
        <Masonry items={feed} keyOf={(listing) => listing.id} render={(listing) => (
            <ListingCard
              listing={listing}
              readOnly
              showOwnPoster
              isNew={newIds.has(listing.id)}
              onRespond={() => respond(listing)}
              queuedPosition={responsePositions[listing.id]}
              onViewMessage={() => viewMessage(listing.id)}
              onConnect={listing.kind === 'wish' && !listing.isMine ? () => setConnectingWish(listing) : undefined}
            >
              <PossibleMatches offer={listing} />
            </ListingCard>
        )} />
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
  groupChoiceText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  groupChoiceTextSelected: { color: Palette.white },
  headerAction: { flexShrink: 0 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 25, zIndex: 5 },
  groupName: { flex: 1, color: Palette.ink, fontFamily: 'Georgia', fontSize: 22 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  groupMark: { width: 45, height: 45, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  groupInitial: { color: Palette.white, fontFamily: 'Georgia', fontSize: 22 },
  description: { color: Palette.muted, fontSize: 13, lineHeight: 19 },
  facts: { gap: 6, padding: 14, borderRadius: 6, backgroundColor: Palette.greenSoft, marginBottom: 12 },
  fact: { color: Palette.ink, fontSize: 12 },
  factStrong: { fontWeight: '800' },
  seeAll: { color: Palette.green, fontWeight: '800', textDecorationLine: 'underline' },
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
