import { NativeTabs } from 'expo-router/native-tabs';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Palette.paper}
      indicatorColor={Palette.greenSoft}
      tintColor={Palette.green}
      labelStyle={{ selected: { color: Palette.green } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{navTitles.listings}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="square.grid.2x2" md="dashboard" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>{navTitles.groups}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.2" md="groups" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="conversations">
        <NativeTabs.Trigger.Label>{navTitles.conversations}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="bubble.left.and.bubble.right" md="chat" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
