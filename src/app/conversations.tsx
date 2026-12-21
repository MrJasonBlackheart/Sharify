import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AccountSheet } from '@/components/account-sheet';
import { ActionButton, AppHeader, SectionTitle } from '@/components/app-controls';
import { NotificationSheet } from '@/components/notification-sheet';
import { Palette } from '@/constants/community-theme';
import { useIsWideScreen } from '@/hooks/use-is-wide-screen';
import { useCommunity, type Conversation } from '@/state/community-context';

const memberDirectory: Record<string, string[]> = {
  maple: ['Mara', 'Andre', 'Priya', 'Eli'],
  tools: ['Daniel', 'Ari', 'Noah'],
  pantry: ['Nico', 'Sam', 'Inez'],
};

export default function ConversationsScreen() {
  const {
    groups, conversations, connectionRequests, notifications,
    startConversation, sendMessage, blockConversation, acceptConnectionRequest,
  } = useCommunity();
  const isWide = useIsWideScreen();
  const [activeId, setActiveId] = useState('');
  const [draft, setDraft] = useState('');
  const [newChatVisible, setNewChatVisible] = useState(false);
  const [groupId, setGroupId] = useState(groups[0]?.id ?? '');
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const active = conversations.find((conversation) => conversation.id === activeId) ?? (isWide ? conversations[0] : undefined);
  const visibleConversations = useMemo(() => conversations.filter((conversation) => !conversation.blocked), [conversations]);
  const pendingIncoming = connectionRequests.filter((request) => request.direction === 'incoming');
  const pendingOutgoing = connectionRequests.filter((request) => request.direction === 'outgoing');
  const group = groups.find((item) => item.id === groupId) ?? groups[0];
  const availableMembers = (group ? memberDirectory[group.id] ?? ['Mara', 'Daniel', 'Nico'] : [])
    .filter((member) => !conversations.some((conversation) => conversation.person === member && conversation.blocked));

  const createChat = (member: string) => {
    if (!group) return;
    const id = startConversation(member, group.name);
    if (!id) return;
    setActiveId(id);
    setNewChatVisible(false);
  };

  const submitMessage = () => {
    if (!active || active.blocked || !draft.trim()) return;
    sendMessage(active.id, draft);
    setDraft('');
  };

  const selectConversation = (conversation: Conversation) => setActiveId(conversation.id);

  const inbox = (
    <View style={[styles.inboxPane, isWide && styles.inboxWide]}>
      <ScrollView style={styles.inboxScroll} contentContainerStyle={styles.inboxContent}>
        {pendingIncoming.length > 0 && <>
          <SectionTitle title="Requests" />
          {pendingIncoming.map((request) => <View key={request.id} style={styles.requestCard}>
            <View style={styles.requestBody}><Text style={styles.requestTitle}>{request.requester} wants to connect</Text><Text style={styles.requestMeta}>{request.title}</Text></View>
            <ActionButton label="Accept" onPress={() => { acceptConnectionRequest(request.id); setActiveId(`chat-${request.id}`); }} small tone="dark" icon="check" />
          </View>)}
        </>}
        {!!pendingOutgoing.length && <Text style={styles.pendingNote}>{pendingOutgoing.length} connection {pendingOutgoing.length === 1 ? 'request' : 'requests'} waiting for acceptance</Text>}
        <SectionTitle title="Messages" />
        {visibleConversations.map((conversation) => (
          <Pressable key={conversation.id} onPress={() => selectConversation(conversation)} style={[styles.conversationRow, active?.id === conversation.id && styles.conversationSelected]}>
            <View style={[styles.avatar, conversation.id.endsWith('daniel') ? styles.avatarOchre : styles.avatarMint]}><Text style={styles.avatarText}>{conversation.person.slice(0, 1)}</Text></View>
            <View style={styles.conversationCopy}>
              <View style={styles.conversationHeading}><Text style={styles.personName}>{conversation.person}</Text><Text style={styles.groupName}>{conversation.group}</Text></View>
              <Text style={styles.subject} numberOfLines={1}>{conversation.subject}</Text>
              <Text style={styles.preview} numberOfLines={1}>{conversation.messages.at(-1)?.text ?? 'Start the conversation'}</Text>
            </View>
            {!!conversation.unread && <View style={styles.unreadDot}><Text style={styles.unreadText}>{conversation.unread}</Text></View>}
          </Pressable>
        ))}
        {!visibleConversations.length && <Text style={styles.emptyText}>No conversations yet.</Text>}
      </ScrollView>
      <View style={styles.inboxFooter}>
        <ActionButton label="New message" icon="plus" onPress={() => setNewChatVisible(true)} tone="dark" />
      </View>
    </View>
  );

  const thread = active ? (
    <View style={[styles.threadPane, isWide && styles.threadWide]}>
      <View style={styles.threadHeader}>
        <View style={styles.threadIdentity}>
          {!isWide && <Pressable onPress={() => setActiveId('')} style={styles.backButton}><Text style={styles.backText}>Back</Text></Pressable>}
          <View style={[styles.avatar, styles.avatarMint]}><Text style={styles.avatarText}>{active.person.slice(0, 1)}</Text></View>
          <View style={styles.threadNames}><Text style={styles.threadPerson}>{active.person}</Text><Text style={styles.threadMeta}>{active.group} · {active.subject}</Text></View>
        </View>
        <Pressable onPress={() => blockConversation(active.id)} disabled={active.blocked} style={[styles.blockButton, active.blocked && styles.blockedButton]}><Text style={[styles.blockText, active.blocked && styles.blockedText]}>{active.blocked ? 'Blocked' : 'Block'}</Text></Pressable>
      </View>
      <ScrollView style={styles.messages} contentContainerStyle={styles.messageList}>
        {!active.messages.length && <Text style={styles.startPrompt}>Start with what you need to coordinate. No contact details are required here.</Text>}
        {active.messages.map((message) => <View key={message.id} style={[styles.messageRow, message.mine && styles.messageMine]}>
          <View style={[styles.bubble, message.mine ? styles.bubbleMine : styles.bubbleOther]}><Text style={[styles.messageText, message.mine && styles.messageTextMine]}>{message.text}</Text><Text style={[styles.messageTime, message.mine && styles.messageTimeMine]}>{message.time}</Text></View>
        </View>)}
      </ScrollView>
      {active.blocked ? <View style={styles.blockedNotice}><Text style={styles.blockedNoticeText}>This member is blocked. Messaging is disabled.</Text></View> : <View style={styles.composer}>
        <TextInput value={draft} onChangeText={setDraft} placeholder="Write a message" placeholderTextColor={Palette.muted} style={styles.messageInput} onSubmitEditing={submitMessage} returnKeyType="send" />
        <ActionButton label="Send" onPress={submitMessage} icon="send" tone="dark" disabled={!draft.trim()} />
      </View>}
    </View>
  ) : (
    <View style={[styles.threadEmpty, isWide && styles.threadWide]}><Text style={styles.emptyTitle}>A good exchange starts with a conversation.</Text><Text style={styles.emptyCopy}>Choose a message, or start a conversation with a member of one of your groups.</Text><ActionButton label="New conversation" onPress={() => setNewChatVisible(true)} icon="plus" tone="dark" /></View>
  );

  return (
    <>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.page}>
          <AppHeader
              title="Conversations"
              unreadCount={notifications.filter((notification) => !notification.read).length}
              onNotifications={() => setNotificationsVisible(true)}
              onProfile={() => setAccountVisible(true)}
              onSettings={() => setSettingsVisible(true)}
            />
          <View style={[styles.workspace, isWide && styles.workspaceWide]}>
            {(!activeId || isWide) && inbox}
            {(activeId || isWide) && thread}
          </View>
        </View>
      </SafeAreaView>

      <Modal visible={newChatVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setNewChatVisible(false)}>
        <View style={styles.newRoot}>
          <View style={styles.newHeader}><View><Text style={styles.connectEyebrow}>GROUP MEMBERS</Text><Text style={styles.newTitle}>New conversation</Text></View><Pressable onPress={() => setNewChatVisible(false)} accessibilityLabel="Close new conversation" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable></View>
          <ScrollView contentContainerStyle={styles.newContent}>
            <Text style={styles.sectionLabel}>Choose a group</Text>
            <View style={styles.groupChoices}>{groups.map((item) => <Pressable key={item.id} onPress={() => setGroupId(item.id)} style={[styles.groupChip, item.id === groupId && styles.groupChipSelected]}><Text style={[styles.groupChipText, item.id === groupId && styles.groupChipTextSelected]}>{item.name}</Text></Pressable>)}</View>
            <SectionTitle title="Members" detail="Only members of your selected group are listed." />
            {availableMembers.map((member) => <Pressable key={member} onPress={() => createChat(member)} style={styles.memberRow}>
              <View style={[styles.avatar, styles.avatarMint]}><Text style={styles.avatarText}>{member.slice(0, 1)}</Text></View><Text style={styles.memberName}>{member}</Text><Text style={styles.memberAction}>Message</Text>
            </Pressable>)}
            <Text style={styles.privacyFootnote}>Names are fictional demo accounts. Real invitations, accounts, and message delivery are not connected in this prototype.</Text>
          </ScrollView>
        </View>
      </Modal>
      <NotificationSheet visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
      <AccountSheet visible={accountVisible} onClose={() => setAccountVisible(false)} />
      <AccountSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} view="settings" />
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
  inboxFooter: { paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14, backgroundColor: Palette.paper },
  requestCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 11, marginBottom: 8, backgroundColor: Palette.amberSoft, borderRadius: 7 },
  requestBody: { flex: 1 },
  requestTitle: { color: Palette.ink, fontSize: 12, fontWeight: '800' },
  requestMeta: { color: Palette.muted, fontSize: 10, marginTop: 3 },
  pendingNote: { color: Palette.blue, fontSize: 10, fontWeight: '700', marginVertical: 6 },
  conversationRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 8, borderRadius: 5 },
  conversationSelected: { backgroundColor: Palette.greenSoft },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  avatarMint: { backgroundColor: Palette.greenSoft },
  avatarOchre: { backgroundColor: Palette.amberSoft },
  avatarText: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 18 },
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
  blockButton: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 5, backgroundColor: Palette.coralSoft },
  blockText: { color: Palette.coral, fontSize: 10, fontWeight: '800' },
  blockedButton: { backgroundColor: '#e9e9e3' },
  blockedText: { color: Palette.muted },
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
  startPrompt: { alignSelf: 'center', maxWidth: 260, textAlign: 'center', color: Palette.muted, fontSize: 11, lineHeight: 17, marginVertical: 28 },
  composer: { flexDirection: 'row', gap: 8, padding: 10, alignItems: 'center' },
  messageInput: { flex: 1, minHeight: 40, borderWidth: 0, borderRadius: 6, backgroundColor: '#edf0e9', color: Palette.ink, paddingHorizontal: 11, fontSize: 12 },
  blockedNotice: { padding: 14, backgroundColor: Palette.coralSoft },
  blockedNoticeText: { color: Palette.coral, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  threadEmpty: { flex: 1, minHeight: 300, alignItems: 'flex-start', justifyContent: 'center', padding: 24, gap: 10 },
  emptyTitle: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 20, maxWidth: 320 },
  emptyCopy: { color: Palette.muted, fontSize: 12, lineHeight: 18, maxWidth: 350 },
  newRoot: { flex: 1, backgroundColor: Palette.canvas },
  newHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper },
  connectEyebrow: { color: Palette.coral, fontWeight: '800', letterSpacing: 1.4, fontSize: 10, marginBottom: 3 },
  newTitle: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  newContent: { padding: 22, gap: 9, maxWidth: 620, width: '100%', alignSelf: 'center' },
  sectionLabel: { color: Palette.ink, fontSize: 12, fontWeight: '800' },
  groupChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 10 },
  groupChip: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: 5, backgroundColor: '#e9ebe3' },
  groupChipSelected: { backgroundColor: Palette.ink, borderColor: Palette.ink },
  groupChipText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  groupChipTextSelected: { color: Palette.white },
  memberRow: { minHeight: 55, flexDirection: 'row', alignItems: 'center', gap: 10 },
  memberName: { color: Palette.ink, fontSize: 12, fontWeight: '800', flex: 1 },
  memberAction: { color: Palette.green, fontSize: 10, fontWeight: '800' },
  privacyFootnote: { color: Palette.muted, fontSize: 10, lineHeight: 15, marginTop: 8 },
});
