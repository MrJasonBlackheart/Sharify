import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton, SectionTitle } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { useCommunity } from '@/state/community-context';

export function NotificationSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { notifications, connectionRequests, markNotificationsRead, acceptConnectionRequest } = useCommunity();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <View><Text style={styles.eyebrow}>PRIVATE TO YOU</Text><Text style={styles.title}>{navTitles.notifications}</Text></View>
          <View style={styles.headerActions}>
            <Pressable onPress={markNotificationsRead} accessibilityRole="button" style={styles.markRead}><Text style={styles.markReadText}>Mark read</Text></Pressable>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close notifications" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Recent activity" detail="These alerts are visible only to you." />
          {notifications.map((notification) => {
            const request = notification.requestId ? connectionRequests.find((item) => item.id === notification.requestId && item.direction === 'incoming') : undefined;
            return (
              <View key={notification.id} style={[styles.notification, !notification.read && styles.notificationUnread]}>
                <View style={styles.notificationMark}><Text style={styles.markText}>{request ? '↗' : '•'}</Text></View>
                <View style={styles.notificationBody}>
                  <Text style={styles.notificationText}>{notification.text}</Text>
                  <Text style={styles.notificationTime}>{notification.time}</Text>
                  {request && <View style={styles.requestRow}><Text style={styles.requestNote}>Accepting opens a private conversation.</Text><ActionButton label="Accept request" onPress={() => acceptConnectionRequest(request.id)} tone="dark" small icon="check" /></View>}
                </View>
              </View>
            );
          })}
          {!notifications.length && <Text style={styles.empty}>You are all caught up.</Text>}
          <Text style={styles.footnote}>In-app notifications are always enabled. Optional email and push settings are in {navTitles.settings}.</Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  eyebrow: { color: Palette.coral, fontWeight: '800', letterSpacing: 1.4, fontSize: 10, marginBottom: 3 },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  markRead: { paddingHorizontal: 10, paddingVertical: 8 },
  markReadText: { color: Palette.green, fontSize: 11, fontWeight: '800' },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 9, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  notification: { flexDirection: 'row', padding: 14, gap: 10, borderRadius: 7, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper },
  notificationUnread: { borderLeftWidth: 4, borderLeftColor: Palette.coral },
  notificationMark: { width: 24, height: 24, borderRadius: 12, backgroundColor: Palette.coralSoft, alignItems: 'center', justifyContent: 'center' },
  markText: { color: Palette.coral, fontSize: 15, fontWeight: '800' },
  notificationBody: { flex: 1, gap: 4 },
  notificationText: { color: Palette.ink, fontSize: 13, lineHeight: 18 },
  notificationTime: { color: Palette.muted, fontSize: 10 },
  requestRow: { marginTop: 8, gap: 8, alignItems: 'flex-start' },
  requestNote: { color: Palette.muted, fontSize: 11 },
  empty: { color: Palette.muted, paddingVertical: 22, textAlign: 'center' },
  footnote: { color: Palette.muted, fontSize: 11, lineHeight: 16, marginTop: 9 },
});
