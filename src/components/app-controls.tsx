import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Layout, Palette } from '@/constants/community-theme';
import { useIsWideScreen } from '@/hooks/use-is-wide-screen';

const icons = {
  bell: { ios: 'bell', android: 'notifications_none', web: 'notifications' },
  profile: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
  plus: { ios: 'plus', android: 'add', web: 'add' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  delete: { ios: 'trash', android: 'delete_outline', web: 'delete_outline' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  photo: { ios: 'photo', android: 'image', web: 'image' },
  message: { ios: 'bubble.left', android: 'chat_bubble_outline', web: 'chat_bubble_outline' },
  send: { ios: 'paperplane', android: 'send', web: 'send' },
  settings: { ios: 'gearshape', android: 'settings', web: 'settings' },
} as const;
type IconKey = keyof typeof icons;

interface AppHeaderProps {
  title: string;
  unreadCount: number;
  onNotifications: () => void;
  onProfile: () => void;
  onSettings: () => void;
}

export function AppHeader({ title, unreadCount, onNotifications, onProfile, onSettings }: AppHeaderProps) {
  const isWide = useIsWideScreen();
  const hasSidebar = Platform.OS === 'web' && isWide;

  return (
    <View style={styles.header}>
      <View style={[styles.brandLine, hasSidebar && styles.brandLineWide]}>
        <Text style={styles.brandName}>SHARIFY</Text>
      </View>
      <View style={[styles.titleRow, hasSidebar && styles.titleRowWide]}>
        <Text style={styles.pageTitle}>{title}</Text>
        {!hasSidebar && <View style={styles.headerActions}>
          <IconButton label="Notifications" icon="bell" onPress={onNotifications} badge={unreadCount} borderless />
          <IconButton label="Edit account" icon="profile" onPress={onProfile} borderless />
          <IconButton label="Settings" icon="settings" onPress={onSettings} borderless />
        </View>}
      </View>
    </View>
  );
}

export function IconButton({ label, icon, onPress, badge, borderless = false }: { label: string; icon: IconKey; onPress: () => void; badge?: number; borderless?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.iconButton, borderless && styles.iconButtonBorderless, pressed && styles.pressed]}>
      <SymbolView name={icons[icon]} size={19} tintColor={Palette.ink} />
      {!!badge && <View style={styles.badge}><Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View>}
    </Pressable>
  );
}

export function ActionButton({ label, onPress, tone = 'dark', icon, disabled = false, small = false }: {
  label: string;
  onPress: () => void;
  tone?: 'dark' | 'light' | 'accent' | 'quiet';
  icon?: IconKey;
  disabled?: boolean;
  small?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [
      styles.actionButton,
      styles[`button_${tone}`],
      small && styles.actionButtonSmall,
      disabled && styles.buttonDisabled,
      pressed && !disabled && styles.pressed,
    ]}>
      {icon && <SymbolView name={icons[icon]} size={15} tintColor={tone === 'dark' ? Palette.white : tone === 'accent' ? Palette.white : Palette.ink} />}
      <Text style={[styles.actionText, tone === 'dark' && styles.actionTextLight, tone === 'accent' && styles.actionTextLight, small && styles.actionTextSmall]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Tag({ children, color = 'green' }: { children: string; color?: 'green' | 'coral' | 'blue' }) {
  const tone = color === 'coral' ? styles.tagCoral : color === 'blue' ? styles.tagBlue : styles.tagGreen;
  return <View style={[styles.tag, tone]}><Text style={styles.tagText}>{children}</Text></View>;
}

export function StatusLabel({ status }: { status: 'available' | 'pending' | 'completed' | 'expired' }) {
  const tone = status === 'pending' ? styles.statusPending : status === 'completed' || status === 'expired' ? styles.statusCompleted : styles.statusAvailable;
  const label = status === 'available' ? 'Available' : status === 'pending' ? 'In progress' : status === 'expired' ? 'Expired' : 'Completed';
  return <View style={[styles.status, tone]}><Text style={styles.statusText}>{label}</Text></View>;
}

export function SectionTitle({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {detail && <Text style={styles.sectionDetail}>{detail}</Text>}
      </View>
      {action}
    </View>
  );
}

export function ScreenFrame({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Palette.canvas },
  screenContent: { width: '100%', maxWidth: Layout.contentWidth, alignSelf: 'center', paddingHorizontal: Layout.pageGutter, paddingTop: 14, paddingBottom: 46 },
  header: { paddingBottom: 24 },
  brandLine: { minHeight: 22, justifyContent: 'center', marginBottom: 6 },
  brandLineWide: { marginTop: 23.5 },
  brandName: { color: Palette.ink, fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  titleRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  titleRowWide: { marginTop: 14 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  iconButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: Palette.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Palette.line, position: 'relative' },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 16, height: 16, borderRadius: 8, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.coral, borderWidth: 1, borderColor: Palette.canvas },
  badgeText: { color: Palette.white, fontSize: 9, fontWeight: '800' },
  pageTitle: { flexShrink: 1, minWidth: 0, fontFamily: 'Georgia', color: Palette.ink, fontSize: 29, lineHeight: 35 },
  actionButton: { minHeight: 42, borderRadius: 7, paddingHorizontal: 15, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  actionButtonSmall: { minHeight: 34, paddingHorizontal: 11 },
  button_dark: { backgroundColor: Palette.ink },
  button_light: { backgroundColor: Palette.paper, borderWidth: 1, borderColor: Palette.line },
  button_accent: { backgroundColor: Palette.coral },
  button_quiet: { backgroundColor: 'transparent' },
  buttonDisabled: { opacity: 0.45 },
  actionText: { color: Palette.ink, fontSize: 13, fontWeight: '700' },
  actionTextLight: { color: Palette.white },
  actionTextSmall: { fontSize: 12 },
  card: { backgroundColor: Palette.paper, borderWidth: 1, borderColor: Palette.line, borderRadius: 8, padding: 17 },
  tag: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 4 },
  tagGreen: { backgroundColor: Palette.greenSoft },
  tagCoral: { backgroundColor: Palette.coralSoft },
  tagBlue: { backgroundColor: Palette.blueSoft },
  tagText: { color: Palette.ink, fontSize: 11, fontWeight: '700' },
  status: { alignSelf: 'flex-start', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4 },
  statusAvailable: { backgroundColor: Palette.greenSoft },
  statusPending: { backgroundColor: Palette.amberSoft },
  statusCompleted: { backgroundColor: '#e9e9e3' },
  statusText: { color: Palette.ink, fontSize: 10, fontWeight: '800', letterSpacing: 0.2 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13, marginTop: 8, gap: 12 },
  sectionCopy: { flex: 1 },
  sectionTitle: { color: Palette.ink, fontSize: 18, fontWeight: '700' },
  sectionDetail: { color: Palette.muted, fontSize: 12, marginTop: 3 },
  pressed: { opacity: 0.72 },
    iconButtonBorderless: { borderWidth: 0, backgroundColor: 'transparent' },
});
