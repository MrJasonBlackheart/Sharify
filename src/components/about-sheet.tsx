import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';

export function AboutSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [donateNote, setDonateNote] = useState(false);
  const close = () => { setDonateNote(false); onClose(); };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{navTitles.about}</Text>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close about" style={styles.close}><Text style={styles.closeText}>x</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.body}>Sharify helps neighbors share what they have and find what they need, inside small private groups. Offer something to lend, give away, or swap, or post a request, and let people you already trust respond. Nothing is sold, and nothing is public.</Text>
          <Text style={styles.body}>Sharify is a prototype. The people, groups and listings you see are fictional, and everything resets when the app restarts.</Text>
          <View style={styles.donate}>
            <ActionButton label="Donate" icon="heart" onPress={() => setDonateNote(true)} tone="dark" />
            {donateNote && <Text style={styles.note}>Donations are not available in this prototype yet.</Text>}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 17, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line },
  title: { color: Palette.ink, fontFamily: 'Georgia', fontSize: 30 },
  close: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  content: { padding: 22, gap: 14, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  body: { color: Palette.ink, fontSize: 14, lineHeight: 22 },
  donate: { gap: 8, marginTop: 6, alignItems: 'flex-start' },
  note: { color: Palette.muted, fontSize: 12 },
});
