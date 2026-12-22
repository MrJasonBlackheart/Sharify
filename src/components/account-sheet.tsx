import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ActionButton, SectionTitle } from '@/components/app-controls';
import { Avatar } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { useCommunity } from '@/state/community-context';

export function AccountSheet({ visible, onClose, view = 'account' }: { visible: boolean; onClose: () => void; view?: 'account' | 'settings' }) {
  const { displayName, emailNotifications, pushNotifications, updateProfile, avatarUri, setAvatarUri, updateNotificationPreferences, conversations, blockConversation } = useCommunity();
  const [name, setName] = useState(displayName);
  const [email, setEmail] = useState(emailNotifications);
  const [push, setPush] = useState(pushNotifications);
  const [saved, setSaved] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const pickPhoto = async () => {
    setPhotoError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.7, exif: false });
      if (!result.canceled) setAvatarUri(result.assets[0]?.uri);
    } catch {
      setPhotoError('Photo selection is not available in this preview.');
    }
  };

  const save = () => {
    if (view === 'settings') updateNotificationPreferences(email, push);
    else updateProfile(name);
    setSaved(true);
  };

  const close = () => {
    setName(displayName);
    setEmail(emailNotifications);
    setPush(pushNotifications);
    setSaved(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{view === 'settings' ? navTitles.settings : navTitles.profile}</Text>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close account settings" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          {view === 'settings' ? <>
            <SectionTitle title="Notifications" detail="In-app alerts are always on. Choose any extra channels." />
            <View style={styles.preferenceRow}><View style={styles.preferenceCopy}><Text style={styles.preferenceTitle}>In-app</Text><Text style={styles.preferenceNote}>Match alerts and new messages</Text></View><Text style={styles.alwaysOn}>Always on</Text></View>
            <View style={styles.preferenceRow}><View style={styles.preferenceCopy}><Text style={styles.preferenceTitle}>Email</Text><Text style={styles.preferenceNote}>A message when something needs your attention</Text></View><Switch value={email} onValueChange={setEmail} trackColor={{ true: Palette.green }} /></View>
            <View style={styles.preferenceRow}><View style={styles.preferenceCopy}><Text style={styles.preferenceTitle}>Push notifications</Text><Text style={styles.preferenceNote}>Alerts on this device</Text></View><Switch value={push} onValueChange={setPush} trackColor={{ true: Palette.green }} /></View>
            <View style={styles.notice}><Text style={styles.noticeText}>Email and push delivery are not connected in this prototype.</Text></View>
          </> : <>
            <SectionTitle title="Profile" detail="Only the details you choose to share are shown to group members." />
            <View style={styles.avatarRow}>
              <Avatar name="You" size={72} />
              <View style={styles.avatarActions}>
                <ActionButton label={avatarUri ? 'Change photo' : 'Upload photo'} onPress={pickPhoto} tone="light" small />
                {!!avatarUri && <Pressable onPress={() => setAvatarUri(undefined)} accessibilityRole="button"><Text style={styles.blockText}>Remove photo</Text></Pressable>}
              </View>
            </View>
            {!!photoError && <Text style={styles.emptyText}>{photoError}</Text>}
            <Text style={styles.label}>Display name</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Name shown in groups" placeholderTextColor={Palette.muted} style={styles.input} maxLength={48} />
            <View style={styles.notice}><Text style={styles.noticeText}>No email, phone number, address, or exact location is collected by this prototype.</Text></View>
            <SectionTitle title="Blocked members" detail="Blocked members cannot start a conversation with you." />
            {conversations.filter((conversation) => !conversation.blocked).length ? conversations.filter((conversation) => !conversation.blocked).map((conversation) => (
              <View style={styles.memberRow} key={conversation.id}>
                <View style={styles.memberCopy}><Text style={styles.memberName}>{conversation.person}</Text><Text style={styles.memberGroup}>{conversation.group}</Text></View>
                <Pressable onPress={() => blockConversation(conversation.id)} style={styles.blockButton}><Text style={styles.blockText}>Block</Text></Pressable>
              </View>
            )) : <Text style={styles.emptyText}>No active conversations to block.</Text>}
          </>}
          {saved && <Text style={styles.savedText}>Changes saved for this preview.</Text>}
          <View style={styles.actions}><ActionButton label="Done" onPress={close} tone="light" /><ActionButton label="Save changes" onPress={save} icon="check" /></View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 25 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 10, paddingBottom: 42, maxWidth: 700, width: '100%', alignSelf: 'center' },
  avatarRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 },
  avatarActions: { gap: 8, alignItems: 'flex-start' },
  label: { color: Palette.ink, fontSize: 12, fontWeight: '800', marginTop: 4 },
  input: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: Palette.line, borderRadius: 6, backgroundColor: Palette.paper, color: Palette.ink, fontSize: 14 },
  notice: { borderRadius: 5, backgroundColor: Palette.greenSoft, padding: 11, marginBottom: 5 },
  noticeText: { color: Palette.ink, fontSize: 11, lineHeight: 16 },
  preferenceRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: Palette.line, gap: 12 },
  preferenceCopy: { flex: 1 },
  preferenceTitle: { color: Palette.ink, fontSize: 13, fontWeight: '700' },
  preferenceNote: { color: Palette.muted, fontSize: 11, marginTop: 3, lineHeight: 15 },
  alwaysOn: { color: Palette.green, fontSize: 11, fontWeight: '800' },
  memberRow: { minHeight: 53, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: Palette.line },
  memberCopy: { flex: 1 },
  memberName: { color: Palette.ink, fontSize: 13, fontWeight: '700' },
  memberGroup: { color: Palette.muted, fontSize: 11, marginTop: 3 },
  blockButton: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 5, backgroundColor: Palette.coralSoft },
  blockText: { color: Palette.coral, fontSize: 11, fontWeight: '800' },
  emptyText: { color: Palette.muted, fontSize: 12 },
  savedText: { color: Palette.green, fontWeight: '700', fontSize: 12, marginTop: 6 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 10 },
});
