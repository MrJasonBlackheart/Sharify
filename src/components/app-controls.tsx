import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Layout, Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { useAppSheets } from '@/components/app-sheets';
import { useCommunity } from '@/state/community-context';

export const icons = {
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
  chevronDown: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  heart: { ios: 'heart', android: 'favorite_border', web: 'favorite_border' },
  filter: { ios: 'line.3.horizontal.decrease', android: 'filter_list', web: 'filter_list' },
} as const;
export type IconKey = keyof typeof icons;

export function AppHeader({ title, action }: { title: string; action?: ReactNode }) {
  const { notifications } = useCommunity();
  const { openNotifications, openProfile, openSettings, openAbout } = useAppSheets();
  // On web these live in the nav bar; native tabs cannot host extra buttons.
  const showActions = Platform.OS !== 'web';

  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Text style={styles.pageTitle}>{title}</Text>
        {action}
        {showActions && <View style={styles.headerActions}>
          <IconButton label={navTitles.notifications} icon="bell" onPress={openNotifications} badge={notifications.filter((item) => !item.read).length} borderless />
          <IconButton label={navTitles.profile} icon="profile" onPress={openProfile} borderless />
          <IconButton label={navTitles.settings} icon="settings" onPress={openSettings} borderless />
          <IconButton label={navTitles.about} icon="info" onPress={openAbout} borderless />
        </View>}
      </View>
    </View>
  );
}

// Shared green count badge for notifications and unseen group listings.
export function CountBadge({ count, style }: { count: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.countBadge, style]}><Text style={styles.countBadgeText}>{count > 9 ? '9+' : count}</Text></View>;
}

export function IconButton({ label, icon, onPress, badge, borderless = false }: { label: string; icon: IconKey; onPress: () => void; badge?: number; borderless?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.iconButton, borderless && styles.iconButtonBorderless, pressed && styles.pressed]}>
      <SymbolView name={icons[icon]} size={19} tintColor={Palette.ink} />
      {!!badge && <CountBadge count={badge} style={styles.badge} />}
    </Pressable>
  );
}

export function ActionButton({ label, onPress, tone = 'dark', icon, disabled = false }: {
  label: string;
  onPress: () => void;
  tone?: 'dark' | 'light' | 'accent' | 'quiet';
  icon?: IconKey;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" style={({ pressed }) => [
      styles.actionButton,
      styles[`button_${tone}`],
      disabled && styles.buttonDisabled,
      pressed && !disabled && styles.pressed,
    ]}>
      {icon && <SymbolView name={icons[icon]} size={15} tintColor={tone === 'dark' ? Palette.white : tone === 'accent' ? Palette.white : Palette.ink} />}
      <Text style={[styles.actionText, tone === 'dark' && styles.actionTextLight, tone === 'accent' && styles.actionTextLight]}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Tag({ children, color = 'green', small }: { children: string; color?: 'green' | 'coral' | 'blue'; small?: boolean }) {
  const tone = color === 'coral' ? styles.tagCoral : color === 'blue' ? styles.tagBlue : styles.tagGreen;
  return <View style={[styles.tag, tone, small && styles.tagSmall]}><Text style={[styles.tagText, small && styles.tagTextSmall]}>{children}</Text></View>;
}

export function StatusLabel({ status }: { status: 'available' | 'pending' | 'completed' | 'expired' }) {
  if (status === 'available') return null;
  const tone = status === 'pending' ? styles.statusPending : styles.statusCompleted;
  const label = status === 'pending' ? 'In progress' : status === 'expired' ? 'Expired' : 'Archived';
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
  titleRow: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
  iconButton: { width: 38, height: 38, borderRadius: 19, backgroundColor: Palette.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Palette.line, position: 'relative' },
  badge: { position: 'absolute', top: -3, right: -3 },
  countBadge: { minWidth: 13, height: 13, borderRadius: 7, paddingHorizontal: 3.5, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.green },
  countBadgeText: { color: Palette.white, fontSize: 7, fontWeight: '800' },
  pageTitle: { flexShrink: 1, minWidth: 0, fontFamily: 'Georgia', color: Palette.ink, fontSize: 35, lineHeight: 42 },
  actionButton: { minHeight: 34, borderRadius: 7, paddingHorizontal: 11, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  button_dark: { backgroundColor: Palette.ink },
  button_light: { backgroundColor: Palette.paper, borderWidth: 1, borderColor: Palette.line },
  button_accent: { backgroundColor: Palette.coral },
  button_quiet: { backgroundColor: 'transparent' },
  buttonDisabled: { opacity: 0.45 },
  actionText: { color: Palette.ink, fontSize: 13, fontWeight: '700' },
  actionTextLight: { color: Palette.white },
  card: { backgroundColor: Palette.paper, borderWidth: 1, borderColor: Palette.line, borderRadius: 8, padding: 17 },
  tag: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  tagSmall: { paddingHorizontal: 6, paddingVertical: 3 },
  tagTextSmall: { fontSize: 8 },
  tagGreen: { backgroundColor: Palette.greenSoft },
  tagCoral: { backgroundColor: Palette.coralSoft },
  tagBlue: { backgroundColor: Palette.blueSoft },
  tagText: { color: Palette.ink, fontSize: 11, fontWeight: '700' },
  status: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4 },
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
