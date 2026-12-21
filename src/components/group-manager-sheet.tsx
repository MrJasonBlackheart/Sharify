import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ActionButton, SectionTitle } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { useCommunity } from '@/state/community-context';

export function GroupManagerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { groups, createGroup, joinByInviteCode, setGroupInviteMode } = useCommunity();
  const [name, setName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [membersCanInvite, setMembersCanInvite] = useState(false);
  const [notice, setNotice] = useState('');

  const addGroup = () => {
    if (!name.trim()) return;
    createGroup(name, membersCanInvite);
    setName('');
    setMembersCanInvite(false);
    setNotice('Your private group is ready.');
  };

  const joinGroup = () => {
    if (joinByInviteCode(inviteCode)) {
      setInviteCode('');
      setNotice('You joined Community Garden.');
    } else {
      setNotice('That invite code was not recognized.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <View><Text style={styles.eyebrow}>PRIVATE CIRCLES</Text><Text style={styles.title}>Manage groups</Text></View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close group manager" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Your groups" detail="Groups are private. Joining requires an invitation." />
          {groups.map((group) => (
            <View key={group.id} style={styles.groupRow}>
              <View style={[styles.groupMark, { backgroundColor: group.color }]}><Text style={styles.groupInitial}>{group.name.slice(0, 1)}</Text></View>
              <View style={styles.groupCopy}><Text style={styles.groupName}>{group.name}</Text><Text style={styles.groupMeta}>{group.members} members · {group.isCreator ? 'You created this group' : 'Member'}</Text></View>
              {group.isCreator ? <View style={styles.inviteToggle}><Text style={styles.inviteLabel}>Members can invite</Text><Switch value={group.canInvite} onValueChange={(value) => setGroupInviteMode(group.id, value)} trackColor={{ true: Palette.green }} /></View> : <Text style={styles.permission}>{group.canInvite ? 'Member invites' : 'Creator invites'}</Text>}
            </View>
          ))}

          <View style={styles.formSection}>
            <SectionTitle title="Create a private group" detail="You can choose who is allowed to invite new members." />
            <TextInput value={name} onChangeText={setName} placeholder="Group name" placeholderTextColor={Palette.muted} style={styles.input} maxLength={54} />
            <View style={styles.preferenceRow}><Text style={styles.preferenceText}>Allow any member to invite</Text><Switch value={membersCanInvite} onValueChange={setMembersCanInvite} trackColor={{ true: Palette.green }} /></View>
            <ActionButton label="Create group" onPress={addGroup} tone="dark" icon="plus" disabled={!name.trim()} />
          </View>

          <View style={styles.formSection}>
            <SectionTitle title="Join with an invite" detail="A group will not appear in public search." />
            <View style={styles.joinRow}><TextInput value={inviteCode} onChangeText={setInviteCode} autoCapitalize="characters" placeholder="Invite code" placeholderTextColor={Palette.muted} style={[styles.input, styles.codeInput]} maxLength={24} /><ActionButton label="Join" onPress={joinGroup} tone="light" disabled={!inviteCode.trim()} /></View>
            <Text style={styles.demoHint}>Demo invite: GARDEN-42</Text>
          </View>
          {!!notice && <Text style={styles.notice}>{notice}</Text>}
          <Text style={styles.footnote}>Group membership and invitation settings in this prototype are temporary and reset when it restarts.</Text>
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
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 9, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  groupRow: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: Palette.line, paddingVertical: 9 },
  groupMark: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  groupInitial: { color: Palette.white, fontFamily: 'Georgia', fontSize: 18 },
  groupCopy: { flex: 1, minWidth: 90 },
  groupName: { color: Palette.ink, fontWeight: '800', fontSize: 13 },
  groupMeta: { color: Palette.muted, fontSize: 10, marginTop: 4 },
  inviteToggle: { alignItems: 'center', maxWidth: 115 },
  inviteLabel: { color: Palette.muted, fontSize: 9, textAlign: 'center', marginBottom: 2 },
  permission: { color: Palette.green, fontWeight: '700', fontSize: 10, maxWidth: 90, textAlign: 'right' },
  formSection: { borderTopWidth: 1, borderColor: Palette.line, paddingTop: 14, marginTop: 14, gap: 9 },
  input: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: Palette.line, borderRadius: 6, backgroundColor: Palette.paper, color: Palette.ink, fontSize: 14 },
  preferenceRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preferenceText: { color: Palette.ink, fontSize: 12, fontWeight: '600' },
  joinRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  codeInput: { flex: 1 },
  demoHint: { color: Palette.muted, fontSize: 10 },
  notice: { color: Palette.green, fontSize: 12, fontWeight: '700', marginTop: 8 },
  footnote: { color: Palette.muted, fontSize: 10, lineHeight: 15, marginTop: 10 },
});
