import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ActionButton, AppHeader, Card } from '@/components/app-controls';
import { Masonry } from '@/components/masonry';
import { ListingCard } from '@/components/listing-card';
import { SearchFilter, matchesSearch, sortListings, type ListingScope, type ListingSort } from '@/components/search-filter';
import { PossibleMatches } from '@/components/possible-matches';
import { ListingEditor } from '@/components/listing-editor';
import { Palette } from '@/constants/community-theme';
import { navTitles } from '@/constants/navigation';
import { getListingStatus, useCommunity, type Listing, type ListingKind, type NewListing } from '@/state/community-context';


const filters = [
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
] as const;

type Filter = typeof filters[number]['id'];

export default function ListingsScreen() {
  const {
    listings, now, addListing, updateListing,
    completeListing, reactivateListing, deleteListing,
  } = useCommunity();
  const [filter, setFilter] = useState<Filter>('active')
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<ListingScope>('All');
  const [sort, setSort] = useState<ListingSort>('Newest');
  const [menuOpen, setMenuOpen] = useState(false);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Listing | undefined>();
  const [editorKey, setEditorKey] = useState(0);
  const [initialKind, setInitialKind] = useState<ListingKind>('offer');
  const [savedNotice, setSavedNotice] = useState('');

  const mine = useMemo(() => listings.filter((listing) => listing.isMine), [listings]);
  const visibleListings = sortListings(mine.filter((listing) => {
    const status = getListingStatus(listing, now);
    const archived = status === 'completed' || status === 'expired';
    return (filter === 'archived' ? archived : !archived) && matchesSearch(listing, query, scope);
  }), sort);

  const openNew = (kind: ListingKind = scope === 'Requests' ? 'wish' : 'offer') => {
    setEditorKey((current) => current + 1);
    setEditing(undefined);
    setInitialKind(kind);
    setEditorVisible(true);
  };

  const deleteListing_ = (id: string) => {
    deleteListing(id);
    setEditorVisible(false);
    setEditing(undefined);
    setSavedNotice('Your listing was deleted.');
  };

  const saveListing = (draft: NewListing, id?: string) => {
    if (id) updateListing(id, draft);
    else addListing(draft);
    setEditorVisible(false);
    setEditing(undefined);
    setSavedNotice(id ? 'Your changes are saved.' : 'Your listing is live in the selected groups.');
  };

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.page}>
        <AppHeader title={navTitles.listings} />

        <View style={styles.filterBar}>
          <View style={styles.filters}>
            {filters.map((item) => <Pressable key={item.id} onPress={() => setFilter(item.id)} accessibilityRole="button" style={[styles.filterButton, filter === item.id && styles.filterSelected]}><Text style={[styles.filterText, filter === item.id && styles.filterTextSelected]}>{item.label}</Text></Pressable>)}
          </View>
        </View>

        <View style={styles.toolbar}>
          <SearchFilter query={query} onQueryChange={setQuery} scope={scope} onScopeChange={setScope} scopes={['All', 'Offers', 'Requests', 'Yours']} sort={sort} onSortChange={setSort} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} />
          <ActionButton label="Add listing" icon="plus" onPress={() => openNew()} tone="dark" disabled={filter === 'archived'} />
        </View>

        {savedNotice ? <Pressable onPress={() => setSavedNotice('')} style={styles.savedNotice}><Text style={styles.savedText}>{savedNotice}</Text><Text style={styles.dismissText}>Dismiss</Text></Pressable> : null}

        <Masonry items={visibleListings} keyOf={(listing) => listing.id} render={(listing) => (
            <ListingCard
              listing={listing}
              onEdit={() => { setEditorKey((current) => current + 1); setEditing(listing); setEditorVisible(true); }}
              onComplete={() => completeListing(listing.id)}
              onReactivate={() => reactivateListing(listing.id)}
            >
            <PossibleMatches offer={listing} />
            </ListingCard>
        )} />
        {!visibleListings.length && <Card style={styles.emptyCard}><Text style={styles.emptyTitle}>Nothing in this view yet</Text><Text style={styles.emptyBody}>Add an offer or a request and choose which groups can see it.</Text><ActionButton label="Create a listing" icon="plus" onPress={() => openNew()} disabled={filter === 'archived'} /></Card>}

      </ScrollView>
      <ListingEditor key={editorKey} visible={editorVisible} onClose={() => { setEditorVisible(false); setEditing(undefined); }} editing={editing} initialKind={initialKind} onSave={saveListing} onDelete={deleteListing_} />
    </>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Palette.canvas },
  page: { flexGrow: 1, backgroundColor: Palette.canvas, paddingHorizontal: 22, paddingTop: 14, paddingBottom: 42, maxWidth: 1120, width: '100%', alignSelf: 'center' },
  filterBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' },
  filters: { flexDirection: 'row', padding: 3, borderRadius: 7, backgroundColor: '#e8e9e1', gap: 2 },
  filterButton: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 5 },
  filterSelected: { backgroundColor: Palette.paper },
  filterText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  filterTextSelected: { color: Palette.ink },
  savedNotice: { backgroundColor: Palette.greenSoft, borderRadius: 5, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between' },
  savedText: { color: Palette.green, fontWeight: '700', fontSize: 12 },
  dismissText: { color: Palette.muted, fontSize: 11, fontWeight: '700' },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 25, zIndex: 5 },
  emptyCard: { alignItems: 'flex-start', gap: 9, paddingVertical: 24 },
  emptyTitle: { fontFamily: 'Georgia', fontSize: 20, color: Palette.ink },
  emptyBody: { color: Palette.muted, fontSize: 12, lineHeight: 18, marginBottom: 5 },
});
