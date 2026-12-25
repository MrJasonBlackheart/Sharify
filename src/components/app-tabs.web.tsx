import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import { router, usePathname } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CountBadge, icons } from '@/components/app-controls';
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
const GROUP_ROW_HEIGHT = 36;
const RESERVED_HEIGHT = 470;
type TabName = keyof typeof tabIcons;

export default function AppTabs() {
  const wide = useIsWideScreen();
  const { notifications, conversations, groups, selectedGroupId, setSelectedGroupId, unseenCount } = useCommunity();
  const pathname = usePathname();
  const { height } = useWindowDimensions();
  const [listToggled, setListToggled] = useState<boolean | null>(null);
  // Open by default unless the group list would crowd the actions pinned at the bottom.
  const fitsOpen = groups.length * GROUP_ROW_HEIGHT <= height - RESERVED_HEIGHT;
  const groupsOpen = listToggled ?? fitsOpen;
  const onGroupsPage = pathname.startsWith('/explore');
  const { openNotifications, openProfile, openSettings, openAbout } = useAppSheets();
  const unreadMessages = conversations.reduce((total, conversation) => total + (conversation.blocked ? 0 : conversation.unread), 0);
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
          <TabTrigger name="messages" href="/messages" asChild>
            <TabButton icon="messages" wide={wide} badge={unreadMessages}>{navTitles.messages}</TabButton>
          </TabTrigger>
          <TabTrigger name="activity" href="/explore" asChild>
            <TabButton icon="activity" wide={wide} onSelect={() => setSelectedGroupId('all')}>{navTitles.groups}</TabButton>
          </TabTrigger>
          {wide && <View style={styles.chevronAnchor}>
            <Pressable onPress={() => setListToggled(!groupsOpen)} accessibilityRole="button" accessibilityLabel={groupsOpen ? 'Collapse group list' : 'Expand group list'} accessibilityState={{ expanded: groupsOpen }} hitSlop={6} style={styles.chevron}>
              <SymbolView name={groupsOpen ? icons.chevronDown : icons.chevronRight} size={16} tintColor={Palette.muted} />
            </Pressable>
          </View>}
          {wide && groupsOpen && groups.map((group) => {
            const unseen = unseenCount(group.id);
            const active = onGroupsPage && selectedGroupId === group.id;
            return (
              <Pressable key={group.id} onPress={() => { setSelectedGroupId(group.id); router.navigate('/explore'); }} accessibilityRole="link" accessibilityLabel={unseen ? `${group.name}, ${unseen} new` : group.name} style={({ pressed }) => [styles.groupItem, active && styles.groupItemActive, pressed && styles.pressed]}>
                <Text numberOfLines={1} style={[styles.groupText, active && styles.tabTextSelected]}>{group.name}</Text>
                {!!unseen && <CountBadge count={unseen} style={styles.badgeInline} />}
              </Pressable>
            );
          })}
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
        {!!badge && !wide && <CountBadge count={badge} style={styles.badge} />}
      </View>
      <Text numberOfLines={1} style={[styles.tabText, !wide && styles.tabTextCompact]}>{label}</Text>
      {!!badge && wide && <CountBadge count={badge} style={styles.badgeInline} />}
    </Pressable>
  );
}

export function TabButton({ children, isFocused, icon, wide = false, onSelect, badge, ...props }: TabTriggerSlotProps & { icon: TabName; wide?: boolean; onSelect?: () => void; badge?: number }) {
  const { ref, ...pressableProps } = props;

  return (
    <Pressable {...pressableProps} onPress={(event) => { onSelect?.(); pressableProps.onPress?.(event); }} accessibilityRole="tab" accessibilityState={{ selected: isFocused }} style={({ pressed }) => StyleSheet.flatten([styles.tabButton, wide ? styles.tabButtonWide : styles.tabButtonCompact, isFocused && styles.tabButtonSelected, pressed && styles.pressed])}>
      <View>
        <SymbolView name={tabIcons[icon]} size={18} tintColor={isFocused ? Palette.green : Palette.muted} />
        {!!badge && !wide && <CountBadge count={badge} style={styles.badge} />}
      </View>
      <Text numberOfLines={1} style={[styles.tabText, !wide && styles.tabTextCompact, isFocused && styles.tabTextSelected]}>{children}</Text>
      {!!badge && wide && <CountBadge count={badge} style={styles.badgeInline} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brand: { color: Palette.green, fontFamily: 'Georgia', fontSize: 13, fontWeight: '700', letterSpacing: 2, paddingHorizontal: 12, paddingBottom: 14, userSelect: 'none' },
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
  // Zero-height anchor so the chevron overlays the Groups row without wrapping the tab trigger.
  chevronAnchor: { height: 0, marginBottom: -7, zIndex: 2 },
  chevron: { position: 'absolute', right: 8, top: -40, width: 22, height: 22, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  groupItem: { minHeight: 36, marginLeft: 30, marginTop: -4, borderRadius: 6, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  groupItemActive: { backgroundColor: Palette.greenSoft },
  groupText: { flexShrink: 1, flexGrow: 1, color: Palette.muted, fontSize: 12, fontWeight: '600' },
  sidebarActions: { marginTop: 'auto', gap: 7 },
  compactActions: { flex: 3, flexDirection: 'row', alignItems: 'center' },
  badge: { position: 'absolute', top: -5, right: -8 },
  badgeInline: { marginLeft: 'auto' },
  tabText: { color: Palette.muted, fontSize: 12, fontWeight: '700' },
  tabTextCompact: { fontSize: 9, textAlign: 'center' },
  tabTextSelected: { color: Palette.green, fontWeight: '800' },
  pressed: { opacity: 0.72 },
});
