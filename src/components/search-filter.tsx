import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { IconButton } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import type { Listing } from '@/state/community-context';

export const listingScopes = ['All', 'New', 'Offers', 'Requests', 'Yours'] as const;
export type ListingScope = typeof listingScopes[number];

export const listingSorts = ['Newest', 'Oldest', 'Expiration'] as const;
export type ListingSort = typeof listingSorts[number];

// Listings are stored newest first, so list order is the creation order.
export function sortListings(listings: Listing[], sort: ListingSort) {
  if (sort === 'Oldest') return [...listings].reverse();
  if (sort === 'Expiration') return [...listings].sort((a, b) => (a.expiresAt ?? Infinity) - (b.expiresAt ?? Infinity));
  return listings;
}

export function matchesSearch(listing: Listing, query: string, scope: ListingScope, newIds?: Set<string>) {
  const needle = query.trim().toLowerCase();
  return (scope === 'All' || (scope === 'New' && !!newIds?.has(listing.id)) || (scope === 'Offers' && listing.kind === 'offer') || (scope === 'Requests' && listing.kind === 'wish') || (scope === 'Yours' && listing.isMine)) &&
    (!needle || [listing.title, listing.description, listing.owner, ...listing.tags].some((text) => text?.toLowerCase().includes(needle)));
}

export function SearchFilter({ query, onQueryChange, scope, onScopeChange, sort, onSortChange, menuOpen, onMenuOpenChange, scopes = listingScopes }: {
  scopes?: readonly ListingScope[];
  query: string;
  onQueryChange: (value: string) => void;
  scope: ListingScope;
  onScopeChange: (value: ListingScope) => void;
  sort: ListingSort;
  onSortChange: (value: ListingSort) => void;
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}) {
  return (
    <View style={styles.searchWrap}>
      <View style={styles.searchBox}>
        <TextInput value={query} onChangeText={onQueryChange} placeholder="Search" placeholderTextColor={Palette.muted} accessibilityLabel="Search listings" style={styles.search} />
        {!!query && <Pressable onPress={() => onQueryChange('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={8} style={styles.clear}><Text style={styles.clearText}>×</Text></Pressable>}
      </View>
      <View>
        <IconButton label={`Filter: ${scope}, sort: ${sort}`} icon="filter" onPress={() => onMenuOpenChange(!menuOpen)} />
        {scope !== 'All' && <View pointerEvents="none" style={styles.filterDot} />}
        {menuOpen && <Pressable accessibilityLabel="Close filter menu" onPress={() => onMenuOpenChange(false)} style={styles.backdrop} />}
        {menuOpen && <View style={styles.menu}>
          <Text style={styles.menuHeading}>Filter</Text>
          {scopes.map((item) => <Pressable key={item} onPress={() => { onScopeChange(item); onMenuOpenChange(false); }} accessibilityRole="menuitem" style={[styles.menuItem, scope === item && styles.menuItemSelected]}><Text style={[styles.menuText, scope === item && styles.menuTextSelected]}>{item}</Text></Pressable>)}
          <View style={styles.menuDivider} />
          <Text style={styles.menuHeading}>Sort</Text>
          {listingSorts.map((item) => <Pressable key={item} onPress={() => { onSortChange(item); onMenuOpenChange(false); }} accessibilityRole="menuitem" style={[styles.menuItem, sort === item && styles.menuItemSelected]}><Text style={[styles.menuText, sort === item && styles.menuTextSelected]}>{item}</Text></Pressable>)}
        </View>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: 420 },
  searchBox: { flex: 1, justifyContent: 'center' },
  clear: { position: 'absolute', right: 6, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  clearText: { color: Palette.muted, fontSize: 18, lineHeight: 20, fontWeight: '700' },
  filterDot: { position: 'absolute', top: -2, right: -2, width: 10, height: 10, borderRadius: 5, backgroundColor: Palette.coral, borderWidth: 1, borderColor: Palette.canvas },
  backdrop: { position: 'absolute', top: -3000, left: -3000, right: -3000, bottom: -3000, zIndex: 5 },
  search: { minHeight: 38, paddingHorizontal: 12, paddingRight: 32, borderRadius: 6, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, color: Palette.ink, fontSize: 12 },
  menu: { position: 'absolute', top: 44, left: 0, minWidth: 130, padding: 4, borderRadius: 6, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, zIndex: 10 },
  menuHeading: { paddingHorizontal: 10, paddingTop: 6, paddingBottom: 2, color: Palette.muted, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  menuDivider: { height: 1, backgroundColor: Palette.line, marginVertical: 4 },
  menuItem: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 4 },
  menuItemSelected: { backgroundColor: Palette.greenSoft },
  menuText: { color: Palette.ink, fontSize: 12 },
  menuTextSelected: { fontWeight: '800' },
});
