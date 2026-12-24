import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { icons } from '@/components/app-controls';
import { useAppSheets } from '@/components/app-sheets';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { useIsWideScreen } from '@/hooks/use-is-wide-screen';
import { useCommunity } from '@/state/community-context';

const tabIcons = {
  listings: { ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' },
  activity: { ios: 'person.2', android: 'groups', web: 'groups' },
  messages: { ios: 'bubble.left.and.bubble.right', android: 'chat', web: 'chat' },
} as const;
type TabName = keyof typeof tabIcons;

export default function AppTabs() {
  const wide = useIsWideScreen();
  const { notifications } = useCommunity();
  const { openNotifications, openProfile, openSettings, openAbout } = useAppSheets();
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <Tabs>
      <TabSlot style={StyleSheet.flatten([styles.slot, wide ? styles.slotWide : styles.slotCompact])} />
      <TabList asChild>
        <View style={StyleSheet.flatten([styles.nav, wide ? styles.navWide : styles.navCompact])}>
          {wide && <Text accessibilityRole="header" selectable={false} style={styles.brand}>SHARIFY</Text>}
          <TabTrigger name="listings" href="/" asChild>
            <TabButton icon="listings" wide={wide}>{navTitles.listings}</TabButton>
          </TabTrigger>
          <TabTrigger name="activity" href="/explore" asChild>
            <TabButton icon="activity" wide={wide}>{navTitles.groups}</TabButton>
          </TabTrigger>
          <TabTrigger name="messages" href="/messages" asChild>
            <TabButton icon="messages" wide={wide}>{navTitles.messages}</TabButton>
          </TabTrigger>
          <View style={wide ? styles.sidebarActions : styles.compactActions}>
            <NavAction label={navTitles.notifications} icon="bell" badge={unread} onPress={openNotifications} wide={wide} />
            <NavAction label={navTitles.profile} icon="profile" onPress={openProfile} wide={wide} />
            <NavAction label={navTitles.settings} icon="settings" onPress={openSettings} wide={wide} />
            <NavAction label={navTitles.about} icon="info" onPress={openAbout} wide={wide} />
          </View>
        </View>
      </TabList>
    </Tabs>
  );
}

function NavAction({ label, icon, onPress, badge, wide }: { label: string; icon: 'bell' | 'profile' | 'settings' | 'info'; onPress: () => void; badge?: number; wide: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => StyleSheet.flatten([styles.tabButton, wide ? styles.tabButtonWide : styles.tabButtonCompact, pressed && styles.pressed])}>
      <View>
        <SymbolView name={icons[icon]} size={18} tintColor={Palette.muted} />
        {!!badge && <View style={styles.badge}><Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text></View>}
      </View>
      <Text numberOfLines={1} style={[styles.tabText, !wide && styles.tabTextCompact]}>{label}</Text>
    </Pressable>
  );
}

export function TabButton({ children, isFocused, icon, wide = false, ...props }: TabTriggerSlotProps & { icon: TabName; wide?: boolean }) {
  const { ref, ...pressableProps } = props;

  return (
    <Pressable {...pressableProps} accessibilityRole="tab" accessibilityState={{ selected: isFocused }} style={({ pressed }) => StyleSheet.flatten([styles.tabButton, wide ? styles.tabButtonWide : styles.tabButtonCompact, isFocused && styles.tabButtonSelected, pressed && styles.pressed])}>
      <SymbolView name={tabIcons[icon]} size={18} tintColor={isFocused ? Palette.green : Palette.muted} />
      <Text numberOfLines={1} style={[styles.tabText, !wide && styles.tabTextCompact, isFocused && styles.tabTextSelected]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brand: { color: Palette.green, fontFamily: 'Georgia', fontSize: 18, fontWeight: '700', letterSpacing: 3, paddingHorizontal: 12, paddingBottom: 14, userSelect: 'none' },
  slot: { height: '100%' },
  slotWide: { paddingLeft: 220 },
  slotCompact: { paddingBottom: 78 },
  nav: {
    position: 'absolute',
    backgroundColor: Palette.paper,
    borderColor: Palette.line,
  },
  navWide: {
    top: 0,
    bottom: 0,
    left: 0,
    width: 220,
    borderRightWidth: 1,
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    paddingTop: 26,
    paddingBottom: 24,
    paddingHorizontal: 15,
    gap: 7,
  },
  navCompact: {
    bottom: 12,
    left: 12,
    right: 12,
    minHeight: 62,
    borderWidth: 1,
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingVertical: 5,
  },
  tabButton: { minHeight: 45, borderRadius: 6, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 11 },
  tabButtonWide: { width: '100%', justifyContent: 'flex-start' },
  tabButtonCompact: { flex: 1, minWidth: 0, flexDirection: 'column', justifyContent: 'center', gap: 3, paddingHorizontal: 2 },
  tabButtonSelected: { backgroundColor: Palette.greenSoft },
  sidebarActions: { marginTop: 'auto', gap: 7 },
  compactActions: { flex: 3, flexDirection: 'row', alignItems: 'center' },
  badge: { position: 'absolute', top: -5, right: -8, minWidth: 15, height: 15, borderRadius: 8, paddingHorizontal: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.coral },
  badgeText: { color: Palette.white, fontSize: 9, fontWeight: '800' },
  tabText: { color: Palette.muted, fontSize: 12, fontWeight: '700' },
  tabTextCompact: { fontSize: 9, textAlign: 'center' },
  tabTextSelected: { color: Palette.green, fontWeight: '800' },
  pressed: { opacity: 0.72 },
});
