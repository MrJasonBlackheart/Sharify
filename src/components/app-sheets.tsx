import { createContext, useContext, useMemo, useState, type PropsWithChildren } from 'react';

import { AccountSheet } from '@/components/account-sheet';
import { NotificationSheet } from '@/components/notification-sheet';
import { ProfileSheet, type ProfileTarget } from '@/components/profile-sheet';

interface AppSheetsValue {
  openNotifications: () => void;
  openProfile: () => void;
  openSettings: () => void;
  openPerson: (name: string) => void;
  openGroup: (id: string) => void;
}

const AppSheetsContext = createContext<AppSheetsValue | null>(null);

export function AppSheetsProvider({ children }: PropsWithChildren) {
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [accountVisible, setAccountVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [target, setTarget] = useState<ProfileTarget | null>(null);

  const value = useMemo<AppSheetsValue>(() => ({
    openNotifications: () => setNotificationsVisible(true),
    openProfile: () => setAccountVisible(true),
    openSettings: () => setSettingsVisible(true),
    openPerson: (name) => (name === 'You' ? setAccountVisible(true) : setTarget({ type: 'person', name })),
    openGroup: (id) => setTarget({ type: 'group', id }),
  }), []);

  return (
    <AppSheetsContext.Provider value={value}>
      {children}
      <NotificationSheet visible={notificationsVisible} onClose={() => setNotificationsVisible(false)} />
      <AccountSheet visible={accountVisible} onClose={() => setAccountVisible(false)} />
      <AccountSheet visible={settingsVisible} onClose={() => setSettingsVisible(false)} view="settings" />
      <ProfileSheet target={target} onNavigate={value.openPerson} onNavigateGroup={value.openGroup} onClose={() => setTarget(null)} />
    </AppSheetsContext.Provider>
  );
}

export function useAppSheets() {
  const context = useContext(AppSheetsContext);
  if (!context) throw new Error('useAppSheets must be used within AppSheetsProvider');
  return context;
}
