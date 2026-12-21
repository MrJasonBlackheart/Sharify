import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { ActionButton, Tag } from '@/components/app-controls';
import { Palette } from '@/constants/community-theme';
import { useCommunity, type Listing, type ListingKind, type NewListing, type OfferType } from '@/state/community-context';

const offerTypes: { id: OfferType; label: string; note: string }[] = [
  { id: 'give', label: 'Give away', note: 'No exchange expected' },
  { id: 'lend', label: 'Lend', note: 'Set a return date together' },
  { id: 'swap', label: 'Swap', note: 'Trade for another item' },
  { id: 'service', label: 'Service / resource', note: 'Share time or a skill' },
];

const expiryOptions = [
  { label: '1 day', value: 'In 1 day' },
  { label: '3 days', value: 'In 3 days' },
  { label: '1 week', value: 'In 1 week' },
  { label: 'No expiry', value: undefined },
];

export function ListingEditor({ visible, onClose, editing, initialKind, onSave }: {
  visible: boolean;
  onClose: () => void;
  editing?: Listing;
  initialKind?: ListingKind;
  onSave: (draft: NewListing, id?: string) => void;
}) {
  const { groups, selectedGroupId, availableTags } = useCommunity();
  const [kind, setKind] = useState<ListingKind>(editing?.kind ?? initialKind ?? 'offer');
  const [offerType, setOfferType] = useState<OfferType>(editing?.offerType ?? 'give');
  const [title, setTitle] = useState(editing?.title ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [tags, setTags] = useState<string[]>(editing?.tags ?? []);
  const [groupIds, setGroupIds] = useState<string[]>(editing?.groupIds ?? (selectedGroupId === 'all' ? [groups[0]?.id].filter(Boolean) : [selectedGroupId]));
  const [expiry, setExpiry] = useState<string | undefined>(editing ? editing.expires : 'In 3 days');
  const [quantity, setQuantity] = useState(editing?.quantity ?? 1);
  const [returnBy, setReturnBy] = useState(editing?.returnBy ?? '');
  const [useBy, setUseBy] = useState(editing?.useBy ?? '');
  const [allergens, setAllergens] = useState(editing?.allergens ?? '');
  const [openToOffers, setOpenToOffers] = useState(editing?.openToOffers ?? false);
  const [tradeFor, setTradeFor] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>(editing?.photoUri);
  const [tagQuery, setTagQuery] = useState('');
  const [photoError, setPhotoError] = useState('');

  const toggleItem = (values: string[], setValues: (value: string[]) => void, value: string) => {
    setValues(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  };

  const pickPhoto = async () => {
    setPhotoError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.75,
        exif: false,
      });
      if (!result.canceled) setPhotoUri(result.assets[0]?.uri);
    } catch {
      setPhotoError('Photo selection is not available in this preview.');
    }
  };

  const addCustomTag = () => {
    const normalized = tagQuery.trim().toLocaleLowerCase().replace(/\s+/g, ' ');
    if (!normalized || tags.includes(normalized)) return;
    setTags([...tags, normalized]);
    setTagQuery('');
  };

  const addTag = (tag: string) => {
    setTags([...tags, tag]);
    setTagQuery('');
  };

  const save = () => {
    if (!title.trim() || !groupIds.length || !tags.length) return;
    onSave({
      kind,
      title: title.trim(),
      description: description.trim(),
      offerType: kind === 'offer' ? offerType : undefined,
      tags,
      groupIds,
      expires: expiry,
      expiresAt: expiry === editing?.expires
        ? editing?.expiresAt
        : expiry ? Date.now() + (expiry === 'In 1 day' ? 86_400_000 : expiry === 'In 3 days' ? 259_200_000 : 604_800_000) : undefined,
      quantity,
      returnBy: kind === 'offer' && offerType === 'lend' ? returnBy.trim() : undefined,
      useBy: kind === 'offer' && tags.includes('food') ? useBy.trim() : undefined,
      allergens: kind === 'offer' && tags.includes('food') ? allergens.trim() : undefined,
      openToOffers: kind === 'offer' && offerType === 'swap' ? openToOffers : undefined,
      tradeFor: kind === 'offer' && offerType === 'swap' && !openToOffers ? tradeFor.trim() : undefined,
      photoUri,
    }, editing?.id);
  };

  const groupTags = availableTags(groupIds);
  const normalizedQuery = tagQuery.trim().toLocaleLowerCase();
  const addableTags = groupTags.filter((tag) =>
    !tags.includes(tag) && (!normalizedQuery || tag.includes(normalizedQuery))
  ).slice(0, 10);
  const canCreateCustomTag = !!normalizedQuery && !groupTags.includes(normalizedQuery) && !tags.includes(normalizedQuery);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.modalRoot}>
        <View style={styles.modalHeader}>
          <View>
            <Text style={styles.modalEyebrow}>{editing ? 'UPDATE YOUR POST' : 'NEW COMMUNITY POST'}</Text>
            <Text style={styles.modalTitle}>{editing ? 'Edit listing' : 'Create a listing'}</Text>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close form" style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Text style={styles.fieldLabel}>What are you posting?</Text>
          <View style={styles.segmentRow}>
            {(['offer', 'wish'] as const).map((value) => (
              <Pressable key={value} onPress={() => setKind(value)} style={[styles.segment, kind === value && styles.segmentSelected]}>
                <Text style={[styles.segmentText, kind === value && styles.segmentTextSelected]}>{value === 'offer' ? 'I can share' : 'I am looking for'}</Text>
              </Pressable>
            ))}
          </View>

          {kind === 'offer' && <>
            <Text style={styles.fieldLabel}>How would you like to share it?</Text>
            <View style={styles.offerGrid}>
              {offerTypes.map((option) => (
                <Pressable key={option.id} onPress={() => setOfferType(option.id)} style={[styles.offerOption, offerType === option.id && styles.offerOptionSelected]}>
                  <Text style={[styles.offerOptionTitle, offerType === option.id && styles.offerOptionTitleSelected]}>{option.label}</Text>
                  <Text style={styles.offerOptionNote}>{option.note}</Text>
                </Pressable>
              ))}
            </View>
          </>}

          <Text style={styles.fieldLabel}>Title <Text style={styles.required}>*</Text></Text>
          <TextInput value={title} onChangeText={setTitle} placeholder={kind === 'wish' ? 'What would help?' : 'What can you share?'} placeholderTextColor={Palette.muted} style={styles.input} maxLength={70} />

          <Text style={styles.fieldLabel}>Details</Text>
          <TextInput value={description} onChangeText={setDescription} placeholder="Add useful details, condition, timing, or anything people should know." placeholderTextColor={Palette.muted} style={[styles.input, styles.multiline]} multiline maxLength={400} textAlignVertical="top" />

          {kind === 'offer' && offerType === 'swap' && <>
            <Text style={styles.fieldLabel}>What would you trade for?</Text>
            <TextInput value={tradeFor} onChangeText={setTradeFor} placeholder="Name an item or skill, or leave open" placeholderTextColor={Palette.muted} style={styles.input} maxLength={100} />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Open to other trade offers</Text>
              <Switch value={openToOffers} onValueChange={setOpenToOffers} trackColor={{ true: Palette.green }} />
            </View>
          </>}

          <Text style={styles.fieldLabel}>Share with groups <Text style={styles.required}>*</Text></Text>
          <View style={styles.choiceWrap}>
            {groups.map((group) => {
              const selected = groupIds.includes(group.id);
              return <Pressable key={group.id} onPress={() => toggleItem(groupIds, setGroupIds, group.id)} style={[styles.choiceChip, selected && styles.choiceChipSelected]}><Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{selected ? '✓  ' : ''}{group.name}</Text></Pressable>;
            })}
          </View>

          <View style={styles.fieldLine}>
            <Text style={styles.fieldLabel}>Tags <Text style={styles.required}>*</Text></Text>
            <Text style={styles.fieldHint}>Choose the closest matches. Only matching tags connect wishes and offers.</Text>
          </View>
          {!!tags.length && <View style={[styles.choiceWrap, styles.selectedTags]}>{tags.map((tag) => <Pressable key={tag} onPress={() => toggleItem(tags, setTags, tag)} style={styles.tagRemove}><Tag color="green">{tag}</Tag><Text style={styles.tagRemoveText}>x</Text></Pressable>)}</View>}
          <TextInput value={tagQuery} onChangeText={setTagQuery} onSubmitEditing={canCreateCustomTag ? addCustomTag : undefined} placeholder="Search or add an exact tag" placeholderTextColor={Palette.muted} style={styles.input} maxLength={28} returnKeyType="done" />
          {!!addableTags.length && <View style={styles.choiceWrap}>{addableTags.map((tag) => <Pressable key={tag} onPress={() => addTag(tag)} style={styles.availableTag}><Text style={styles.availableTagText}>+ {tag}</Text></Pressable>)}</View>}
          {!addableTags.length && !canCreateCustomTag && <Text style={styles.tagHint}>Selected tags are saved with this group post.</Text>}
          {canCreateCustomTag && <Pressable onPress={addCustomTag} style={styles.customTagButton}><Text style={styles.customTagText}>Create group tag: “{normalizedQuery}”</Text></Pressable>}

          {kind === 'offer' && <>
            <Text style={styles.fieldLabel}>How many people can this serve?</Text>
            <View style={styles.quantityRow}>
              <Text style={styles.quantityNote}>Set a number for portions or recipients.</Text>
              <Pressable accessibilityLabel="Decrease quantity" onPress={() => setQuantity(Math.max(1, quantity - 1))} style={styles.stepper}><Text style={styles.stepperText}>−</Text></Pressable>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <Pressable accessibilityLabel="Increase quantity" onPress={() => setQuantity(Math.min(99, quantity + 1))} style={styles.stepper}><Text style={styles.stepperText}>+</Text></Pressable>
            </View>
            {offerType === 'lend' && <>
              <Text style={styles.fieldLabel}>Suggested return date</Text>
              <TextInput value={returnBy} onChangeText={setReturnBy} placeholder="For example, next Saturday" placeholderTextColor={Palette.muted} style={styles.input} maxLength={50} />
            </>}
          </>}

          {kind === 'offer' && tags.includes('food') && <>
            <Text style={styles.fieldLabel}>Use by <Text style={styles.optional}>(optional)</Text></Text>
            <TextInput value={useBy} onChangeText={setUseBy} placeholder="Food freshness or expiry" placeholderTextColor={Palette.muted} style={styles.input} maxLength={50} />
            <Text style={styles.fieldLabel}>Allergens or handling notes <Text style={styles.optional}>(optional)</Text></Text>
            <TextInput value={allergens} onChangeText={setAllergens} placeholder="List known allergens or storage details" placeholderTextColor={Palette.muted} style={styles.input} maxLength={120} />
          </>}

          <Text style={styles.fieldLabel}>Keep this listing available</Text>
          <View style={styles.choiceWrap}>{expiryOptions.map((option) => <Pressable key={`listing-${option.label}`} onPress={() => setExpiry(option.value)} style={[styles.expiryChip, expiry === option.value && styles.expirySelected]}><Text style={[styles.expiryText, expiry === option.value && styles.expiryTextSelected]}>{option.label}</Text></Pressable>)}</View>

          <Text style={styles.fieldLabel}>Photo <Text style={styles.optional}>(optional)</Text></Text>
          {photoUri ? (
            <View style={styles.photoPreviewWrap}>
              <Image source={{ uri: photoUri }} style={styles.photoPreview} contentFit="cover" />
              <Pressable onPress={() => setPhotoUri(undefined)} style={styles.removePhoto}><Text style={styles.removePhotoText}>Remove</Text></Pressable>
            </View>
          ) : <Pressable onPress={pickPhoto} style={styles.photoButton}><Text style={styles.photoButtonMark}>＋</Text><Text style={styles.photoButtonText}>Choose one photo</Text></Pressable>}
          {!!photoError && <Text style={styles.photoError}>{photoError}</Text>}
          <Text style={styles.privacyNote}>No money, sales, or sexual content. Listing details are not uploaded or persisted in this preview; selected photos may remain temporarily in the device or browser cache.</Text>
          <View style={styles.formActions}>
            <ActionButton label="Cancel" onPress={onClose} tone="light" />
            <ActionButton label={editing ? 'Save changes' : 'Publish listing'} onPress={save} icon="check" disabled={!title.trim() || !groupIds.length || !tags.length} />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: { flex: 1, backgroundColor: Palette.canvas },
  modalHeader: { paddingHorizontal: 22, paddingTop: 16, paddingBottom: 15, backgroundColor: Palette.paper, borderBottomWidth: 1, borderColor: Palette.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: Palette.coral, marginBottom: 3 },
  modalTitle: { fontFamily: 'Georgia', fontSize: 25, color: Palette.ink },
  closeButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: Palette.canvas, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Palette.ink, fontSize: 27, lineHeight: 29, marginTop: -3 },
  form: { padding: 22, gap: 10, paddingBottom: 40, maxWidth: 760, width: '100%', alignSelf: 'center' },
  fieldLabel: { color: Palette.ink, fontSize: 13, fontWeight: '800', marginTop: 9 },
  required: { color: Palette.coral },
  optional: { color: Palette.muted, fontWeight: '400' },
  input: { borderWidth: 1, borderColor: Palette.line, borderRadius: 6, backgroundColor: Palette.paper, color: Palette.ink, minHeight: 44, paddingHorizontal: 12, fontSize: 14 },
  multiline: { minHeight: 98, paddingTop: 12 },
  segmentRow: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  segment: { flex: 1, minHeight: 40, borderWidth: 1, borderColor: Palette.line, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.paper },
  segmentSelected: { backgroundColor: Palette.green, borderColor: Palette.green },
  segmentText: { color: Palette.ink, fontWeight: '700', fontSize: 13 },
  segmentTextSelected: { color: Palette.white },
  offerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  offerOption: { width: '48%', minHeight: 65, borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, borderRadius: 6, padding: 10 },
  offerOptionSelected: { borderColor: Palette.green, backgroundColor: Palette.greenSoft },
  offerOptionTitle: { color: Palette.ink, fontSize: 13, fontWeight: '800' },
  offerOptionTitleSelected: { color: Palette.green },
  offerOptionNote: { color: Palette.muted, fontSize: 11, marginTop: 4 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 },
  switchLabel: { color: Palette.ink, fontSize: 13 },
  choiceWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  choiceChip: { borderWidth: 1, borderColor: Palette.line, backgroundColor: Palette.paper, borderRadius: 5, paddingHorizontal: 11, paddingVertical: 8 },
  choiceChipSelected: { backgroundColor: Palette.greenSoft, borderColor: Palette.green },
  choiceText: { color: Palette.muted, fontSize: 12, fontWeight: '600' },
  choiceTextSelected: { color: Palette.ink },
  fieldLine: { marginTop: 3 },
  fieldHint: { color: Palette.muted, fontSize: 11, lineHeight: 16, marginTop: 3 },
  selectedTags: { marginTop: 4 },
  tagRemove: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tagRemoveText: { color: Palette.muted, fontSize: 10, fontWeight: '700' },
  availableTag: { borderWidth: 1, borderColor: Palette.line, borderRadius: 4, paddingHorizontal: 9, paddingVertical: 6, backgroundColor: Palette.paper },
  availableTagText: { color: Palette.ink, fontSize: 11, fontWeight: '600' },
  tagHint: { color: Palette.muted, fontSize: 11 },
  customTagButton: { alignSelf: 'flex-start', borderWidth: 1, borderColor: Palette.green, borderRadius: 5, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: Palette.greenSoft },
  customTagText: { color: Palette.green, fontWeight: '800', fontSize: 11 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  quantityNote: { flex: 1, color: Palette.muted, fontSize: 11 },
  stepper: { width: 34, height: 34, borderRadius: 6, backgroundColor: Palette.paper, borderColor: Palette.line, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepperText: { color: Palette.ink, fontSize: 20, fontWeight: '500' },
  quantityValue: { color: Palette.ink, fontWeight: '800', minWidth: 20, textAlign: 'center' },
  expiryChip: { borderWidth: 1, borderColor: Palette.line, borderRadius: 5, paddingHorizontal: 11, paddingVertical: 8, backgroundColor: Palette.paper },
  expirySelected: { backgroundColor: Palette.amberSoft, borderColor: Palette.amber },
  expiryText: { color: Palette.muted, fontSize: 12, fontWeight: '700' },
  expiryTextSelected: { color: Palette.ink },
  photoButton: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderStyle: 'dashed', borderColor: Palette.green, borderRadius: 6, paddingHorizontal: 14, backgroundColor: Palette.greenSoft },
  photoButtonMark: { fontSize: 22, color: Palette.green },
  photoButtonText: { color: Palette.green, fontWeight: '700', fontSize: 13 },
  photoPreviewWrap: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  photoPreview: { width: 82, height: 62, borderRadius: 5, backgroundColor: Palette.line },
  removePhoto: { padding: 10 },
  removePhotoText: { color: Palette.coral, fontWeight: '700', fontSize: 12 },
  photoError: { color: Palette.coral, fontSize: 12 },
  privacyNote: { color: Palette.muted, fontSize: 11, lineHeight: 16, padding: 11, backgroundColor: Palette.greenSoft, borderRadius: 5, marginTop: 5 },
  formActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 9, marginTop: 9 },
});
