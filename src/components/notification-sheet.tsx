import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton, SectionTitle } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { useCommunity } from '@/state/community-context';

export function NotificationSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { notifications, connectionRequests, markNotificationsRead, deleteNotifications, acceptConnectionRequest } = useCommunity();
  const [selection, setSelection] = useState<string[]>([]);
  const selected = selection.filter((id) => notifications.some((item) => item.id === id));
  const allSelected = !!notifications.length && selected.length === notifications.length;
  const toggle = (id: string) => setSelection((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const removeSelected = () => {
    deleteNotifications(selected);
    setSelection([]);
  };
  const markReadRef = useRef(markNotificationsRead);
  useEffect(() => {
    markReadRef.current = markNotificationsRead;
  });

  // Everything shown during a visit counts as viewed once the sheet closes.
  useEffect(() => {
    if (!visible) return;
    return () => markReadRef.current();
  }, [visible]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{navTitles.notifications}</Text>
          <View style={styles.headerActions}>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close notifications" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Recent activity" />
          {!!notifications.length && <View style={styles.toolbar}>
            <Pressable onPress={() => setSelection(allSelected ? [] : notifications.map((item) => item.id))} accessibilityRole="button" style={styles.toolbarButton}><Text style={styles.toolbarText}>{allSelected ? 'Clear selection' : 'Select all'}</Text></Pressable>
            {!!selected.length && <ActionButton label={`Delete (${selected.length})`} onPress={removeSelected} tone="light" small />}
          </View>}
          {notifications.map((notification) => {
            const request = notification.requestId ? connectionRequests.find((item) => item.id === notification.requestId && item.direction === 'incoming') : undefined;
            return (
              <View key={notification.id} style={[styles.notification, !notification.read && styles.notificationUnread]}>
                <Pressable onPress={() => toggle(notification.id)} accessibilityRole="checkbox" accessibilityState={{ checked: selected.includes(notification.id) }} accessibilityLabel="Select notification" style={[styles.checkbox, selected.includes(notification.id) && styles.checkboxOn]}>
                  {selected.includes(notification.id) && <Text style={styles.checkMark}>✓</Text>}
                </Pressable>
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
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 9, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  toolbarButton: { paddingVertical: 8 },
  toolbarText: { color: Palette.green, fontSize: 11, fontWeight: '800' },
  checkbox: { width: 22, height: 22, borderRadius: 5, borderWidth: 1.5, borderColor: Palette.muted, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: Palette.green, borderColor: Palette.green },
  checkMark: { color: Palette.white, fontSize: 13, fontWeight: '800' },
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
});
