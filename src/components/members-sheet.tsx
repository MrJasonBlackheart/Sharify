import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SectionTitle } from '@/components/app-controls';
import { Avatar } from '@/components/person-link';
import { Palette } from '@/constants/community-theme';
import { groupMemberNames, useCommunity } from '@/state/community-context';

export function MembersSheet({ groupId, onClose, onOpenPerson }: { groupId: string | null; onClose: () => void; onOpenPerson: (name: string) => void }) {
  const { groups, displayName } = useCommunity();
  const group = groups.find((item) => item.id === groupId);
  const label = (name: string) => (name === 'You' ? `${displayName} (you)` : name);

  return (
    <Modal visible={!!groupId} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{group ? `${group.name} Members` : 'Members'}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close members" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionTitle title="Members" />
          {!group && <Text style={styles.muted}>This group is not available.</Text>}
          {(group ? groupMemberNames(group) : []).map((name) => (
            <Pressable key={name} onPress={() => onOpenPerson(name)} accessibilityRole="link" style={styles.row}>
              <Avatar name={name} size={30} /><Text style={styles.rowText}>{label(name)}</Text>
              {name === group?.creator && <Text style={styles.kind}>STARTED GROUP</Text>}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  title: { flexShrink: 1, color: Palette.ink, fontFamily: 'Georgia', fontSize: 30 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 9, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: Palette.line },
  rowText: { flex: 1, color: Palette.ink, fontSize: 13, fontWeight: '700' },
  kind: { color: Palette.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  muted: { color: Palette.muted, fontSize: 12 },
});
