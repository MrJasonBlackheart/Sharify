import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AccountSheet } from '@/components/account-sheet';
import { ActionButton, AppHeader, Card } from '@/components/app-controls';
import { GroupManagerSheet } from '@/components/group-manager-sheet';
import { ListingCard } from '@/components/listing-card';
import { NotificationSheet } from '@/components/notification-sheet';
import { Palette } from '@/constants/community-theme';
import { getListingStatus, useCommunity, type Listing } from '@/state/community-context';

export default function ActivityScreen() {
  const {
    groups, listings, notifications, now, selectedGroupId, setSelectedGroupId, responsePositions,
    respondToListing, sendConnectionRequest,
  } = useCommunity();
  const [groupManagerVisible, setGroupManagerVisible] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [connectingWish, setConnectingWish] = useState<Listing | null>(null);
  const [notice, setNotice] = useState('');

  const feed = useMemo(() => listings.filter((listing) =>
    !['completed', 'expired'].includes(getListingStatus(listing, now)) && (selectedGroupId === 'all' || listing.groupIds.includes(selectedGroupId))
  ), [listings, now, selectedGroupId]);

  const matchingOffers = connectingWish ? listings.filter((listing) =>
    listing.isMine && listing.kind === 'offer' && !['completed', 'expired'].includes(getListingStatus(listing, now)) &&
    listing.groupIds.some((groupId) => connectingWish.groupIds.includes(groupId)) &&
    listing.tags.some((tag) => connectingWish.tags.includes(tag))
  ) : [];

  const respond = (listing: Listing) => {
    const position = respondToListing(listing.id);
    return position;
  };

  const connect = (wish: Listing, offer: Listing) => {
    sendConnectionRequest(wish.id, offer.id);
    setConnectingWish(null);
    setNotice('Connection request sent. A conversation opens only after the wish owner accepts.');
  };

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
        <AppHeader
          title="Groups"
          unreadCount={notifications.filter((notification) => !notification.read).length}
          onNotifications={() => setNotificationsVisible(true)}
          onProfile={() => setAccountVisible(true)}
          onSettings={() => setSettingsVisible(true)}
        />

        <View style={styles.groupSelectorRow}>
          <ScrollView horizontal style={styles.groupScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.groupChoices}>
            <Pressable onPress={() => setSelectedGroupId('all')} style={[styles.groupChoice, selectedGroupId === 'all' && styles.groupChoiceSelected]}><Text style={[styles.groupChoiceText, selectedGroupId === 'all' && styles.groupChoiceTextSelected]}>All groups</Text></Pressable>
            {groups.map((group) => <Pressable key={group.id} onPress={() => setSelectedGroupId(group.id)} style={[styles.groupChoice, selectedGroupId === group.id && styles.groupChoiceSelected]}><View style={[styles.groupDot, { backgroundColor: group.color }]} /><Text style={[styles.groupChoiceText, selectedGroupId === group.id && styles.groupChoiceTextSelected]}>{group.name}</Text></Pressable>)}
          </ScrollView>
          <ActionButton label="Manage groups" icon="edit" onPress={() => setGroupManagerVisible(true)} tone="light" small />
        </View>

        {notice ? <Pressable onPress={() => setNotice('')} style={styles.notice}><Text style={styles.noticeText}>{notice}</Text><Text style={styles.dismiss}>x</Text></Pressable> : null}
        {feed.map((listing) => (
          <View key={listing.id}>
            <ListingCard
              listing={listing}
              readOnly
              onRespond={() => respond(listing)}
              queuedPosition={responsePositions[listing.id]}
              onConnect={listing.kind === 'wish' && !listing.isMine ? () => setConnectingWish(listing) : undefined}
            />
          </View>
        ))}
        {!feed.length && <Card style={styles.empty}><Text style={styles.emptyTitle}>A quiet group, for now</Text><Text style={styles.emptyCopy}>New offers and wishes shared here will appear in this feed.</Text></Card>}
      </ScrollView>

      <GroupManagerSheet visible={groupManagerVisible} onClose={() => setGroupManagerVisible(false)} />
      <NotificationSheet visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
      <AccountSheet visible={accountVisible} onClose={() => setAccountVisible(false)} />
      <AccountSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} view="settings" />

      <Modal visible={!!connectingWish} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setConnectingWish(null)}>
        <View style={styles.connectRoot}>
          <View style={styles.connectHeader}><View><Text style={styles.connectEyebrow}>PRIVATE CONNECTION</Text><Text style={styles.connectTitle}>Match an offer</Text></View><Pressable onPress={() => setConnectingWish(null)} accessibilityLabel="Close matching offers" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable></View>
          <ScrollView contentContainerStyle={styles.connectContent}>
            <Text style={styles.connectFor}>Wish: {connectingWish?.title}</Text>
            <Text style={styles.connectHint}>Only your offers with an exact shared tag in one of the same groups are listed.</Text>
            {matchingOffers.map((offer) => <Card key={offer.id} style={styles.offerMatch}><View style={styles.offerMatchCopy}><Text style={styles.offerMatchTitle}>{offer.title}</Text><Text style={styles.offerMatchMeta}>{offer.tags.filter((tag) => connectingWish?.tags.includes(tag)).join(', ')}</Text></View><ActionButton label="Send request" onPress={() => connectingWish && connect(connectingWish, offer)} tone="dark" small icon="message" /></Card>)}
            {!matchingOffers.length && <Card style={styles.empty}><Text style={styles.emptyTitle}>No matching offer yet</Text><Text style={styles.emptyCopy}>Create an offer and add one of this wish’s tags in the same group to connect.</Text></Card>}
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
