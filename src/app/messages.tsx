import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, AppHeader, SectionTitle } from '@/components/app-controls';
import { GroupLink } from '@/components/group-link';
import { PersonAvatarLink, PersonLink } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { useIsWideScreen } from '@/hooks/use-is-wide-screen';
import { useCommunity, type Conversation } from '@/state/community-context';

export default function MessagesScreen() {
  const {
    conversations, connectionRequests, sendMessage, acceptConnectionRequest, confirmResponse, cancelResponse, queuePositionFor,
  } = useCommunity();
  const { conversationId } = useLocalSearchParams<{ conversationId?: string }>();
  const isWide = useIsWideScreen();
  const [activeId, setActiveId] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [openedFromLink, setOpenedFromLink] = useState('');
  if (conversationId && conversationId !== openedFromLink) {
    setOpenedFromLink(conversationId);
    setActiveId(conversationId);
  }
  const active = conversations.find((conversation) => conversation.id === activeId) ?? (isWide ? conversations[0] : undefined);
  const visibleConversations = useMemo(() => conversations.filter((conversation) => !conversation.blocked), [conversations]);
  const pendingIncoming = connectionRequests.filter((request) => request.direction === 'incoming');
  const pendingOutgoing = connectionRequests.filter((request) => request.direction === 'outgoing');
  const draft = active ? drafts[active.id] ?? active.pendingResponse?.draft ?? '' : '';
  const setDraft = (text: string) => active && setDrafts((current) => ({ ...current, [active.id]: text }));
  const submitMessage = () => {
    if (!active || active.blocked || !draft.trim()) return;
    if (active.pendingResponse) confirmResponse(active.id, draft);
    else sendMessage(active.id, draft);
    setDraft('');
  };
  const cancelDraft = () => {
    if (!active) return;
    cancelResponse(active.id);
    setActiveId('');
  };

  const selectConversation = (conversation: Conversation) => setActiveId(conversation.id);

  const inbox = (
    <View style={[styles.inboxPane, isWide && styles.inboxWide]}>
      <ScrollView style={styles.inboxScroll} contentContainerStyle={styles.inboxContent}>
        {pendingIncoming.length > 0 && <>
          <SectionTitle title="Requests" />
          {pendingIncoming.map((request) => <View key={request.id} style={styles.requestCard}>
            <View style={styles.requestBody}><View style={styles.inline}><PersonLink name={request.requester} style={styles.requestTitle} /><Text style={styles.requestTitle}>wants to connect</Text></View><Text style={styles.requestMeta}>{request.title}</Text></View>
            <ActionButton label="Accept" onPress={() => { acceptConnectionRequest(request.id); setActiveId(`chat-${request.id}`); }} small tone="dark" icon="check" />
          </View>)}
        </>}
        {!!pendingOutgoing.length && <Text style={styles.pendingNote}>{pendingOutgoing.length} connection {pendingOutgoing.length === 1 ? 'request' : 'requests'} waiting for acceptance</Text>}
        <SectionTitle title="Messages" />
        {visibleConversations.map((conversation) => (
          <Pressable key={conversation.id} onPress={() => selectConversation(conversation)} style={[styles.conversationRow, active?.id === conversation.id && styles.conversationSelected]}>
            <PersonAvatarLink name={conversation.person} tone={conversation.id.endsWith('daniel') ? 'ochre' : 'mint'} />
            <View style={styles.conversationCopy}>
              <View style={styles.conversationHeading}><PersonLink name={conversation.person} style={styles.personName} showAvatar={false} /><GroupLink name={conversation.group} style={styles.groupName} /></View>
              <Text style={styles.subject} numberOfLines={1}>{conversation.subject}</Text>
              <Text style={styles.preview} numberOfLines={1}>{conversation.messages.at(-1)?.text ?? 'Start the conversation'}</Text>
            </View>
            {!!conversation.unread && <View style={styles.unreadDot}><Text style={styles.unreadText}>{conversation.unread}</Text></View>}
          </Pressable>
        ))}
        {!visibleConversations.length && <Text style={styles.emptyText}>No messages yet.</Text>}
      </ScrollView>
    </View>
  );

  const thread = active ? (
    <View style={[styles.threadPane, isWide && styles.threadWide]}>
      <View style={styles.threadHeader}>
        <View style={styles.threadIdentity}>
          {!isWide && <Pressable onPress={() => setActiveId('')} style={styles.backButton}><Text style={styles.backText}>Back</Text></Pressable>}
          <PersonAvatarLink name={active.person} />
          <View style={styles.threadNames}><PersonLink name={active.person} style={styles.threadPerson} showAvatar={false} /><View style={styles.inline}><GroupLink name={active.group} style={styles.threadMeta} /><Text style={styles.threadMeta}> · {active.subject}</Text></View></View>
        </View>
      </View>
      <ScrollView style={styles.messages} contentContainerStyle={styles.messageList}>
        {!!active.pendingResponse && <View style={styles.queueNotice}><Text style={styles.queueNoticeText}>You will be #{queuePositionFor(active.listingId ?? '')} in line for “{active.subject}” once you send this message. Edit it, send it, or cancel to stay out of the line.</Text></View>}
        {!active.messages.length && !active.pendingResponse && <Text style={styles.startPrompt}>Start with what you need to coordinate. No contact details are required here.</Text>}
        {active.messages.map((message) => <View key={message.id} style={[styles.messageRow, message.mine && styles.messageMine]}>
          <View style={[styles.bubble, message.mine ? styles.bubbleMine : styles.bubbleOther]}><Text style={[styles.messageText, message.mine && styles.messageTextMine]}>{message.text}</Text><Text style={[styles.messageTime, message.mine && styles.messageTimeMine]}>{message.time}</Text></View>
        </View>)}
      </ScrollView>
      {active.blocked ? <View style={styles.blockedNotice}><Text style={styles.blockedNoticeText}>This member is blocked. Messaging is disabled.</Text></View> : <View style={styles.composer}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Write a message" placeholderTextColor={Palette.muted} style={styles.messageInput} onSubmitEditing={submitMessage} returnKeyType="send" />
        {active.pendingResponse && <ActionButton label="Cancel" onPress={cancelDraft} tone="light" />}
        <ActionButton label="Send" onPress={submitMessage} icon="send" tone="dark" disabled={!draft.trim()} />
      </View>}
    </View>
  ) : (
    <View style={[styles.threadEmpty, isWide && styles.threadWide]}><Text style={styles.emptyTitle}>A good exchange starts with a conversation.</Text><Text style={styles.emptyCopy}>Choose a message to continue a conversation.</Text></View>
  );

  return (
    <>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.page}>
          <AppHeader title={navTitles.messages} />
          <View style={[styles.workspace, isWide && styles.workspaceWide]}>
            {(!activeId || isWide) && inbox}
            {(activeId || isWide) && thread}
          </View>
        </View>
      </SafeAreaView>

    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Palette.canvas },
  page: { flex: 1, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 8, maxWidth: 1120, width: '100%', alignSelf: 'center' },
  workspace: { flex: 1, minHeight: 300, backgroundColor: Palette.paper, overflow: 'hidden' },
  workspaceWide: { flexDirection: 'row' },
  inboxPane: { flex: 1, minHeight: 0, flexDirection: 'column' },
  inboxWide: { flex: 0, flexGrow: 0, flexShrink: 0, flexBasis: 330, width: 330, minWidth: 330, paddingRight: 12 },
  inboxScroll: { flex: 1, minHeight: 0 },
  inboxContent: { width: '100%', padding: 14, paddingBottom: 22 },
  requestCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 11, marginBottom: 8, backgroundColor: Palette.amberSoft, borderRadius: 7 },
  inline: { flexDirection: 'row', gap: 4, flexWrap: 'wrap' },
  requestBody: { flex: 1 },
  requestTitle: { color: Palette.ink, fontSize: 12, fontWeight: '800' },
  requestMeta: { color: Palette.muted, fontSize: 10, marginTop: 3 },
  pendingNote: { color: Palette.blue, fontSize: 10, fontWeight: '700', marginVertical: 6 },
  conversationRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, borderRadius: 5 },
  conversationSelected: { backgroundColor: Palette.greenSoft },
  conversationCopy: { flex: 1, minWidth: 0 },
  conversationHeading: { flexDirection: 'row', justifyContent: 'space-between', gap: 5 },
  personName: { color: Palette.ink, fontSize: 12, fontWeight: '800' },
  groupName: { color: Palette.muted, fontSize: 9 },
  subject: { color: Palette.ink, fontSize: 10, fontWeight: '700', marginTop: 3 },
  preview: { color: Palette.muted, fontSize: 10, marginTop: 2 },
  unreadDot: { minWidth: 19, height: 19, borderRadius: 10, backgroundColor: Palette.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  unreadText: { color: Palette.white, fontSize: 9, fontWeight: '800' },
  emptyText: { color: Palette.muted, textAlign: 'center', paddingVertical: 20, fontSize: 12 },
  threadPane: { flex: 1, minHeight: 340 },
  threadWide: { minWidth: 0 },
  threadHeader: { minHeight: 67, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  threadIdentity: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1, minWidth: 0 },
  threadNames: { flex: 1, minWidth: 0 },
  threadPerson: { color: Palette.ink, fontSize: 13, fontWeight: '800' },
  threadMeta: { color: Palette.muted, fontSize: 10, marginTop: 3 },
  backButton: { paddingVertical: 8, paddingRight: 4 },
  backText: { color: Palette.green, fontWeight: '800', fontSize: 11 },
  messages: { flex: 1 },
  messageList: { padding: 14, gap: 10, flexGrow: 1, justifyContent: 'flex-end' },
  messageRow: { flexDirection: 'row', justifyContent: 'flex-start' },
  messageMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '84%', borderRadius: 8, padding: 10 },
  bubbleOther: { backgroundColor: '#edf0e9', borderBottomLeftRadius: 2 },
  bubbleMine: { backgroundColor: Palette.green, borderBottomRightRadius: 2 },
  messageText: { color: Palette.ink, fontSize: 12, lineHeight: 18 },
  messageTextMine: { color: Palette.white },
  messageTime: { color: Palette.muted, fontSize: 9, marginTop: 4, alignSelf: 'flex-end' },
  messageTimeMine: { color: '#d9e8dd' },
  queueNotice: { padding: 12, borderRadius: 6, backgroundColor: Palette.amberSoft },
  queueNoticeText: { color: Palette.ink, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  startPrompt: { alignSelf: 'center', maxWidth: 260, textAlign: 'center', color: Palette.muted, fontSize: 11, lineHeight: 17, marginVertical: 28 },
  composer: { flexDirection: 'row', gap: 8, padding: 10, alignItems: 'center' },
  messageInput: { flex: 1, minHeight: 40, borderWidth: 0, borderRadius: 6, backgroundColor: '#edf0e9', color: Palette.ink, paddingHorizontal: 11, fontSize: 12 },
  blockedNotice: { padding: 14, backgroundColor: Palette.coralSoft },
  blockedNoticeText: { color: Palette.coral, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  threadEmpty: { flex: 1, minHeight: 300, alignItems: 'flex-start', justifyContent: 'center', padding: 24, gap: 10 },
  emptyTitle: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 20, maxWidth: 320 },
  emptyCopy: { color: Palette.muted, fontSize: 12, lineHeight: 18, maxWidth: 350 },
});
