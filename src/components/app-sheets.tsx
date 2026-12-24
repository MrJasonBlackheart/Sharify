import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { AboutSheet } from '@/components/about-sheet';
import { AccountSheet } from '@/components/account-sheet';
import { MembersSheet } from '@/components/members-sheet';
import { NotificationSheet } from '@/components/notification-sheet';
import { router } from 'expo-router';

import { ProfileSheet } from '@/components/profile-sheet';
import { useCommunity } from '@/state/community-context';

interface AppSheetsValue {
  openNotifications: () => void;
  openProfile: () => void;
  openSettings: () => void;
  openAbout: () => void;
  openPerson: (name: string) => void;
  openMembers: (groupId: string) => void;
  openGroup: (id: string) => void;
}

const AppSheetsContext = createContext<AppSheetsValue | null>(null);

export function AppSheetsProvider({ children }: PropsWithChildren) {
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [aboutVisible, setAboutVisible] = useState(false);
  const { setSelectedGroupId } = useCommunity();
  const [membersGroup, setMembersGroup] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);

  const value = useMemo<AppSheetsValue>(() => ({
    openNotifications: () => setNotificationsVisible(true),
    openProfile: () => setAccountVisible(true),
    openSettings: () => setSettingsVisible(true),
    openAbout: () => setAboutVisible(true),
    openPerson: (name) => (name === 'You' ? setAccountVisible(true) : setTarget(name)),
    openMembers: setMembersGroup,
    openGroup: (id) => {
      setTarget(null);
      setSelectedGroupId(id);
      router.navigate('/explore');
    },
  }), [setSelectedGroupId]);

  return (
    <AppSheetsContext.Provider value={value}>
      {children}
      <NotificationSheet visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
      <AccountSheet visible={accountVisible} onClose={() => setAccountVisible(false)} />
      <AccountSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} view="settings" />
      <AboutSheet visible={aboutVisible} onClose={() => setAboutVisible(false)} />
      <MembersSheet groupId={membersGroup} onClose={() => setMembersGroup(null)} onOpenPerson={(name) => { setMembersGroup(null); value.openPerson(name); }} />
      <ProfileSheet name={target} onClose={() => setTarget(null)} />
    </AppSheetsContext.Provider>
  );
}

export function useAppSheets() {
  const context = useContext(AppSheetsContext);
  if (!context) throw new Error('useAppSheets must be used within AppSheetsProvider');
  return context;
}
