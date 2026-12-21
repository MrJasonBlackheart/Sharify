import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AccountSheet } from '@/components/account-sheet';
import { IconButton } from '@/components/app-controls';
import { NotificationSheet } from '@/components/notification-sheet';
import { Palette } from '@/constants/community-theme';
import { useIsWideScreen } from '@/hooks/use-is-wide-screen';
import { useCommunity } from '@/state/community-context';

const tabIcons = {
  listings: { ios: 'square.grid.2x2', android: 'dashboard', web: 'dashboard' },
  activity: { ios: 'person.2', android: 'groups', web: 'groups' },
  conversations: { ios: 'bubble.left.and.bubble.right', android: 'chat', web: 'chat' },
} as const;
type TabName = keyof typeof tabIcons;

export default function AppTabs() {
  const wide = useIsWideScreen();
  const { notifications } = useCommunity();
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  return (
    <>
      <Tabs>
        <TabSlot style={StyleSheet.flatten([styles.slot, wide ? styles.slotWide : styles.slotCompact])} />
        <TabList asChild>
          <View style={StyleSheet.flatten([styles.nav, wide ? styles.navWide : styles.navCompact])}>
            <TabTrigger name="listings" href="/" asChild>
              <TabButton icon="listings" wide={wide}>Listings</TabButton>
            </TabTrigger>
            <TabTrigger name="activity" href="/explore" asChild>
              <TabButton icon="activity" wide={wide}>Groups</TabButton>
            </TabTrigger>
            <TabTrigger name="conversations" href="/conversations" asChild>
              <TabButton icon="conversations" wide={wide}>Conversations</TabButton>
            </TabTrigger>
            {wide && <View style={styles.sidebarActions}>
              <IconButton label="Notifications" icon="bell" badge={notifications.filter((notification) => !notification.read).length} onPress={() => setNotificationsVisible(true)} />
              <IconButton label="Edit account" icon="profile" onPress={() => setAccountVisible(true)} />
              <IconButton label="Settings" icon="settings" onPress={() => setSettingsVisible(true)} />
            </View>}
          </View>
        </TabList>
      </Tabs>
      <NotificationSheet visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
      <AccountSheet visible={accountVisible} onClose={() => setAccountVisible(false)} />
      <AccountSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} view="settings" />
    </>
  );
}

export function TabButton({ children, isFocused, icon, wide = false, ...props }: TabTriggerSlotProps & { icon: TabName; wide?: boolean }) {
  const { ref, ...pressableProps } = props;

  return (
    <Pressable {...pressableProps} accessibilityRole="tab" accessibilityState={{ selected: isFocused }} style={({ pressed }) => StyleSheet.flatten([styles.tabButton, wide && styles.tabButtonWide, isFocused && styles.tabButtonSelected, pressed && styles.pressed])}>
      <SymbolView name={tabIcons[icon]} size={18} tintColor={isFocused ? Palette.green : Palette.muted} />
      <Text style={[styles.tabText, isFocused && styles.tabTextSelected]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    paddingBottom: 168,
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
    justifyContent: 'space-around',
    paddingHorizontal: 4,
    paddingVertical: 5,
  },
  tabButton: { minHeight: 45, borderRadius: 6, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 11 },
  tabButtonWide: { width: '100%', justifyContent: 'flex-start' },
  tabButtonSelected: { backgroundColor: Palette.greenSoft },
  sidebarActions: { position: 'absolute', bottom: 24, left: 0, right: 0, flexDirection: 'column', alignItems: 'center', gap: 12 },
  tabText: { color: Palette.muted, fontSize: 12, fontWeight: '700' },
  tabTextSelected: { color: Palette.green, fontWeight: '800' },
  pressed: { opacity: 0.72 },
});
