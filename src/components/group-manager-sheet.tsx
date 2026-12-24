import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ActionButton, SectionTitle } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { defaultGroupRules, useCommunity } from '@/state/community-context';

export function GroupManagerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { groups, createGroup, leaveGroup, deleteGroup, previewInvite, joinByInviteCode, setGroupInviteMode, setSelectedGroupId } = useCommunity();
  const [name, setName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [membersCanInvite, setMembersCanInvite] = useState(false);
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState(defaultGroupRules);
  const [invite, setInvite] = useState<{ name: string; rules: string; joinedId?: string } | null>(null);
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState<{ id: string; action: 'leave' | 'delete' } | null>(null);
  const pendingGroup = groups.find((group) => group.id === pending?.id);

  const addGroup = () => {
    if (!name.trim()) return;
    createGroup(name, membersCanInvite, description, rules);
    setName('');
    setDescription('');
    setRules(defaultGroupRules);
    setMembersCanInvite(false);
    setNotice('Your group is ready.');
  };

  const joinGroup = () => {
    const preview = previewInvite(inviteCode);
    if (!preview) setNotice('That invite code was not recognized.');
    else if (preview.alreadyJoined) setNotice(`You are already in ${preview.name}.`);
    else { setNotice(''); setInvite({ name: preview.name, rules: preview.rules }); }
  };

  const agreeToRules = () => {
    const joinedId = joinByInviteCode(inviteCode);
    if (joinedId) { setInviteCode(''); setInvite((current) => current && { ...current, joinedId }); }
    else setInvite(null);
  };

  const goToGroup = () => {
    if (invite?.joinedId) setSelectedGroupId(invite.joinedId);
    setInvite(null);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>Manage groups</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close group manager" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Your groups" />
          {groups.map((group, index) => (
            <View key={group.id} style={[styles.groupRow, index === groups.length - 1 && styles.groupRowLast]}>
              <View style={[styles.groupMark, { backgroundColor: group.color }]}><Text style={styles.groupInitial}>{group.name.slice(0, 1)}</Text></View>
              <View style={styles.groupCopy}><Text style={styles.groupName}>{group.name}</Text><Text style={styles.groupMeta}>{group.members} members · {group.isCreator ? 'You created this group' : 'Member'}</Text></View>
              {group.isCreator ? <View style={styles.inviteToggle}><Text style={styles.inviteLabel}>Members can invite</Text><Switch value={group.canInvite} onValueChange={(value) => setGroupInviteMode(group.id, value)} trackColor={{ true: Palette.green }} /></View> : <Text style={styles.permission}>{group.canInvite ? 'Member invites' : 'Creator invites'}</Text>}
              <ActionButton label={group.isCreator ? 'Delete' : 'Leave'} onPress={() => setPending({ id: group.id, action: group.isCreator ? 'delete' : 'leave' })} tone="light" />
            </View>
          ))}

          <View style={[styles.formSection, styles.formSectionFirst]}>
            <SectionTitle title="Create group" />
            <TextInput value={name} onChangeText={setName} placeholder="Group name" placeholderTextColor={Palette.muted} style={styles.input} maxLength={54} />
            <TextInput value={description} onChangeText={setDescription} placeholder="Description" placeholderTextColor={Palette.muted} accessibilityLabel="Group description" style={[styles.input, styles.multiline]} multiline maxLength={200} />
            <Text style={styles.fieldLabel}>Group rules</Text>
            <TextInput value={rules} onChangeText={setRules} accessibilityLabel="Group rules" placeholderTextColor={Palette.muted} style={[styles.input, styles.multiline, styles.rulesInput]} multiline maxLength={600} />
            <View style={styles.preferenceRow}><Text style={styles.preferenceText}>Allow members to invite others</Text><Switch value={membersCanInvite} onValueChange={setMembersCanInvite} trackColor={{ true: Palette.green }} /></View>
            <ActionButton label="Create group" onPress={addGroup} tone="dark" icon="plus" disabled={!name.trim()} />
          </View>

          <View style={styles.formSection}>
            <SectionTitle title="Join with an invite" />
            <View style={styles.joinRow}><TextInput value={inviteCode} onChangeText={setInviteCode} autoCapitalize="characters" placeholder="Invite code" placeholderTextColor={Palette.muted} style={[styles.input, styles.codeInput]} maxLength={24} /><ActionButton label="Join" onPress={joinGroup} tone="light" disabled={!inviteCode.trim()} /></View>
          </View>
          {!!notice && <Text style={styles.notice}>{notice}</Text>}
        </ScrollView>
        <Modal visible={!!invite} transparent animationType="fade" onRequestClose={() => setInvite(null)}>
          <Pressable style={styles.scrim} onPress={invite?.joinedId ? () => setInvite(null) : undefined} accessibilityLabel={invite?.joinedId ? 'Dismiss' : undefined}>
            <Pressable style={styles.dialog} onPress={() => {}}>
              {invite?.joinedId ? <>
                <Pressable onPress={() => setInvite(null)} accessibilityRole="button" accessibilityLabel="Close" style={styles.inviteClose}><Text style={styles.closeText}>x</Text></Pressable>
                <View style={styles.inviteCheck}><Text style={styles.inviteCheckMark}>✓</Text></View>
                <Text style={[styles.dialogTitle, styles.centered]}>Group Joined!</Text>
                <View style={styles.goRow}><ActionButton label="Go to group" onPress={goToGroup} tone="dark" /></View>
              </> : <>
                <Text style={styles.dialogTitle}>{invite?.name} rules</Text>
                <Text style={styles.dialogCopy}>{invite?.rules}</Text>
                <View style={styles.dialogActions}>
                  <ActionButton label="Decline" onPress={() => setInvite(null)} tone="light" />
                  <ActionButton label="Agree" onPress={agreeToRules} tone="dark" />
                </View>
              </>}
            </Pressable>
          </Pressable>
        </Modal>

        <Modal visible={!!pendingGroup} transparent animationType="fade" onRequestClose={() => setPending(null)}>
          <View style={styles.scrim}>
            <View style={styles.dialog} accessibilityRole="alert">
              <Text style={styles.dialogTitle}>{pending?.action === 'delete' ? `Delete ${pendingGroup?.name}?` : `Leave ${pendingGroup?.name}?`}</Text>
              <Text style={styles.dialogCopy}>{pending?.action === 'delete'
                ? 'This permanently deletes the group for everyone. Members will be notified, and active listings shared only with this group will be archived.'
                : 'You will stop seeing this group. Your active listings shared only with it will be archived. You can rejoin with an invite.'}</Text>
              <View style={styles.dialogActions}>
                <ActionButton label="Cancel" onPress={() => setPending(null)} tone="light" />
                <ActionButton label={pending?.action === 'delete' ? 'Delete group' : 'Leave group'} onPress={() => { if (pending) { if (pending.action === 'delete') deleteGroup(pending.id); else leaveGroup(pending.id); } setPending(null); }} tone="dark" />
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center', padding: 22 },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: Palette.paper, borderRadius: 10, padding: 20, gap: 10 },
  dialogTitle: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 20 },
  dialogCopy: { color: Palette.ink, fontSize: 13, lineHeight: 19 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 6 },
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 30 },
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
  groupRowLast: { borderBottomWidth: 0 },
  formSectionFirst: { borderTopWidth: 0, marginTop: 6 },
  multiline: { minHeight: 70, paddingTop: 10, textAlignVertical: 'top' },
  rulesInput: { minHeight: 130, fontSize: 12, lineHeight: 18 },
  fieldLabel: { color: Palette.ink, fontSize: 12, fontWeight: '700' },
  inviteCheck: { width: 64, height: 64, borderRadius: 32, backgroundColor: Palette.green, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  inviteCheckMark: { color: Palette.white, fontSize: 32, fontWeight: '800' },
  inviteClose: { position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  goRow: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'center', marginTop: 6 },
  centered: { textAlign: 'center' },
  formSection: { borderTopWidth: 1, borderColor: Palette.line, paddingTop: 14, marginTop: 14, gap: 9 },
  input: { minHeight: 44, paddingHorizontal: 12, borderWidth: 1, borderColor: Palette.line, borderRadius: 6, backgroundColor: Palette.paper, color: Palette.ink, fontSize: 14 },
  preferenceRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preferenceText: { color: Palette.ink, fontSize: 12, fontWeight: '600' },
  joinRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  codeInput: { flex: 1 },
  notice: { color: Palette.green, fontSize: 12, fontWeight: '700', marginTop: 8 },
});
