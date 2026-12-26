import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';

export type ListingKind = 'offer' | 'wish';
export type ListingStatus = 'available' | 'pending' | 'completed' | 'expired';
export type OfferType = 'give' | 'lend' | 'swap' | 'service';

export interface Group {
  id: string;
  name: string;
  members: number;
  color: string;
  canInvite: boolean;
  isCreator: boolean;
  creator: string;
  description: string;
  rules: string;
  memberNames: string[];
}

export interface Listing {
  id: string;
  kind: ListingKind;
  owner: string;
  isMine: boolean;
  title: string;
  description: string;
  offerType?: OfferType;
  tags: string[];
  groupIds: string[];
  status: ListingStatus;
  expires?: string;
  expiresAt?: number;
  quantity: number;
  acceptedCount?: number;
  responses: number;
  responders?: string[];
  openToOffers?: boolean;
  tradeFor?: string;
  returnBy?: string;
  useBy?: string;
  allergens?: string;
  photoUri?: string;
  image?: number;
}

export interface AppNotification {
  id: string;
  text: string;
  time: string;
  read: boolean;
  listingId?: string;
  recipient?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  mine: boolean;
  time: string;
}

export interface Conversation {
  id: string;
  person: string;
  group: string;
  subject: string;
  unread: number;
  blocked: boolean;
  messages: ChatMessage[];
  listingId?: string;
  pendingResponse?: { draft: string };
}

export interface NewListing {
  kind: ListingKind;
  title: string;
  description: string;
  offerType?: OfferType;
  tags: string[];
  groupIds: string[];
  expires?: string;
  expiresAt?: number;
  quantity: number;
  acceptedCount?: number;
  openToOffers?: boolean;
  tradeFor?: string;
  returnBy?: string;
  useBy?: string;
  allergens?: string;
  photoUri?: string;
}

export function formatExpiry(expiresAt: number, now: number) {
  const remaining = expiresAt - (now || Date.now());
  if (remaining <= 0) return 'Expired';
  const minutes = Math.ceil(remaining / 60_000);
  if (minutes < 60) return `Expires in ${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Expires in ${hours}h`;
  const days = Math.floor(hours / 24);
  return `Expires in ${days} ${days === 1 ? 'day' : 'days'}`;
}

export function getListingStatus(listing: Listing, now: number): ListingStatus {
  if (listing.status !== 'completed' && listing.expiresAt && now >= listing.expiresAt) return 'expired';
  return listing.status;
}

interface CommunityContextValue {
  groups: Group[];
  listings: Listing[];
  notifications: AppNotification[];
  conversations: Conversation[];
  responsePositions: Record<string, number>;
  now: number;
  selectedGroupId: string;
  displayName: string;
  avatarUri?: string;
  setAvatarUri: (uri?: string) => void;
  emailNotifications: boolean;
  pushNotifications: boolean;
  availableTags: (groupIds: string[]) => string[];
  setSelectedGroupId: (id: string) => void;
  unseenCount: (groupId: string) => number;
  viewGroup: (groupId: string, fresh: boolean) => void;
  newListingIds: (groupId: string) => Set<string>;
  addListing: (listing: NewListing) => void;
  updateListing: (id: string, listing: NewListing) => void;
  beginResponse: (listingId: string) => string;
  confirmResponse: (conversationId: string, text: string) => void;
  cancelResponse: (conversationId: string) => void;
  queuePositionFor: (listingId: string) => number;
  completeListing: (id: string) => void;
  reactivateListing: (id: string) => void;
  deleteListing: (id: string) => void;
  sendOfferMessage: (wishId: string, offerId?: string) => void;
  markConversationRead: (id: string) => void;
  startConversation: (person: string, group: string) => string;
  markNotificationsRead: () => void;
  deleteNotifications: (ids: string[]) => void;
  createGroup: (name: string, canInvite: boolean, description?: string, rules?: string) => void;
  leaveGroup: (id: string) => void;
  deleteGroup: (id: string) => void;
  previewInvite: (code: string) => { name: string; rules: string; alreadyJoined: boolean } | undefined;
  joinByInviteCode: (code: string) => string | undefined;
  setGroupInviteMode: (id: string, canInvite: boolean) => void;
  updateProfile: (name: string) => void;
  updateNotificationPreferences: (email: boolean, push: boolean) => void;
  sendMessage: (conversationId: string, text: string) => void;
  blockedPeople: string[];
  blockPerson: (name: string) => void;
  unblockPerson: (name: string) => void;
}

export const defaultGroupRules = [
  'Keep every post and message non-sexual and suitable for all members.',
  'No money solicitations: no selling, payment requests, or fundraising.',
  'Be proper and polite. Treat every member with respect and kindness.',
  'Only share what you are able to give, lend, or help with.',
].join('\n');

const gardenGroup: Group = { id: 'garden', name: 'Community Garden', members: 24, color: '#71834d', canInvite: false, isCreator: false, creator: 'Wren', description: 'Plot holders and neighbors sharing seeds, tools, and harvests.', rules: defaultGroupRules, memberNames: ['Wren', 'Sol', 'Tess', 'You'] };

const initialGroups: Group[] = [
  { id: 'maple', name: 'Maple Street', members: 42, color: '#477c66', canInvite: true, isCreator: false, creator: 'Mara', description: 'Neighbors sharing garden surplus, tools, and know-how along Maple Street.', rules: defaultGroupRules, memberNames: ['Mara', 'Andre', 'Priya', 'Eli', 'Rae', 'You'] },
  { id: 'tools', name: 'Tool Share', members: 18, color: '#c27b3d', canInvite: false, isCreator: true, creator: 'You', description: 'A lending circle for workshop tools and weekend projects.', rules: defaultGroupRules, memberNames: ['You', 'Daniel', 'Ari', 'Noah', 'Mara'] },
  { id: 'pantry', name: 'Pantry Circle', members: 31, color: '#b76453', canInvite: true, isCreator: false, creator: 'Nico', description: 'Pantry staples and food sharing for anyone who needs a hand.', rules: defaultGroupRules, memberNames: ['Nico', 'Sam', 'Inez', 'You'] },
];

const seedNow = Date.now();
const inHours = (hours: number) => seedNow + hours * 3_600_000;

const initialListings: Listing[] = [
  {
    id: 'offer-tomatoes', kind: 'offer', owner: 'Mara', isMine: false, image: require('../../assets/listings/tomatoes.jpg'),
    title: 'Garden tomatoes, ready today', description: 'Four small bags from the backyard. Pick up before the evening.',
    offerType: 'give', tags: ['food', 'produce', 'garden'], groupIds: ['maple', 'pantry'],
    status: 'available', expires: 'Today, 6 pm', expiresAt: inHours(6), quantity: 4, responses: 1,
  },
  {
    id: 'wish-soup', kind: 'wish', owner: 'You', isMine: true,
    title: 'A can of soup for tonight', description: 'Anything shelf-stable is welcome. Thank you.',
    tags: ['food', 'pantry'], groupIds: ['pantry'], status: 'available', quantity: 1, responses: 0,
  },
  {
    id: 'wish-seedlings', kind: 'wish', owner: 'Rae', isMine: false,
    title: 'A few starter plants for my balcony', description: 'Basil or flowers would be wonderful.',
    tags: ['garden', 'plants'], groupIds: ['maple'], status: 'available', quantity: 1, responses: 0,
  },
  {
    id: 'offer-soup', kind: 'offer', owner: 'Nico', isMine: false,
    title: 'Soup and pantry staples', description: 'A few unopened cans available from the community shelf.',
    offerType: 'give', tags: ['food', 'pantry'], groupIds: ['pantry'],
    status: 'available', expires: 'Tomorrow', expiresAt: inHours(24), quantity: 3, responses: 0,
  },
  {
    id: 'offer-saw', kind: 'offer', owner: 'Daniel', isMine: false, image: require('../../assets/listings/table-saw.jpg'),
    title: 'Table saw, weekend loan', description: 'Clean and working. Happy to show you how it is set up.',
    offerType: 'lend', tags: ['tools', 'woodworking', 'workshop'], groupIds: ['tools'],
    status: 'available', expires: 'In 5 days', expiresAt: inHours(120), quantity: 1, responses: 2, responders: ['Iris', 'Noah'],
  },
  {
    id: 'wish-workbench', kind: 'wish', owner: 'Mara', isMine: false,
    title: 'Folding workbench for a project', description: 'Borrowing one for a weekend would be perfect.',
    tags: ['tools', 'woodworking', 'workshop'], groupIds: ['tools'],
    status: 'available', quantity: 1, responses: 0,
  },
  {
    id: 'mine-seedlings', kind: 'offer', owner: 'You', isMine: true, image: require('../../assets/listings/seed-starters.jpg'),
    title: 'Starter plants for a sunny sill', description: 'Basil and marigold seedlings in reused pots.',
    offerType: 'give', tags: ['garden', 'plants'], groupIds: ['maple'],
    status: 'available', expires: 'In 3 days', expiresAt: inHours(72), quantity: 5, responses: 0,
  },
  {
    id: 'mine-compost-bin', kind: 'offer', owner: 'You', isMine: true, image: require('../../assets/listings/compost-bin.jpg'),
    title: 'Rolling compost bin', description: 'Clean and ready to lend for a few weeks.',
    offerType: 'lend', tags: ['garden', 'home'], groupIds: ['maple'],
    status: 'pending', expires: 'In 2 weeks', expiresAt: inHours(336), quantity: 1, acceptedCount: 0, responses: 2, responders: ['Ari', 'Morgan'],
  },
  {
    id: 'mine-workshop', kind: 'offer', owner: 'You', isMine: true,
    title: 'Help assembling a bookshelf', description: 'I can lend a hand and bring the right screwdriver bits.',
    offerType: 'service', tags: ['skills', 'tools', 'home'], groupIds: ['maple'],
    status: 'completed', quantity: 1, responses: 1,
  },
];

const initialConversations: Conversation[] = [
  {
    id: 'chat-mara', person: 'Mara', group: 'Maple Street', subject: 'Garden tomatoes', unread: 2, blocked: false,
    messages: [
      { id: 'm1', text: 'I can set a bag aside for you.', mine: false, time: '10:14' },
      { id: 'm2', text: 'That would be lovely. What time works?', mine: true, time: '10:18' },
      { id: 'm3', text: 'Any time after 4 is good.', mine: false, time: '10:20' },
    ],
  },
  {
    id: 'chat-daniel', person: 'Daniel', group: 'Tool Share', subject: 'Table saw loan', unread: 0, blocked: false,
    messages: [
      { id: 'd1', text: 'The blade guard is included, and I can show you the setup.', mine: false, time: 'Yesterday' },
      { id: 'd2', text: 'Thanks, Saturday morning works for me.', mine: true, time: 'Yesterday' },
    ],
  },
];

const builtInTags = [
  'appliances', 'art', 'baby', 'baking', 'bicycles', 'books', 'camping', 'childcare',
  'cleaning', 'clothing', 'computers', 'crafts', 'education', 'electronics', 'exercise',
  'food', 'furniture', 'garden', 'groceries', 'hair care', 'home', 'home repair', 'kitchen',
  'languages', 'laundry', 'music', 'musical instruments', 'outdoors', 'pantry', 'pet care',
  'plants', 'produce', 'sewing', 'skills', 'sports', 'tools', 'transportation', 'volunteering',
  'woodworking', 'workshop',
];

const memberPool = [
  'Ada', 'Bea', 'Cal', 'Dev', 'Elena', 'Finn', 'Gia', 'Hugo', 'Iris', 'Jonah', 'Kira', 'Leo', 'Maya', 'Nia', 'Omar',
  'Pia', 'Quinn', 'Rosa', 'Sasha', 'Theo', 'Uma', 'Vik', 'Wes', 'Xena', 'Yara', 'Zane', 'Abel', 'Bram', 'Cleo', 'Dara',
  'Esme', 'Felix', 'Greta', 'Hana', 'Ivo', 'Jade', 'Kofi', 'Lena', 'Milo', 'Nell', 'Otto', 'Pearl', 'Remy', 'Sage', 'Tara',
  'Uri', 'Vera', 'Wade', 'Yusuf', 'Zora',
];

// Fictional filler so the member list matches the group's member count.
export function groupMemberNames(group: Group) {
  const names = [...group.memberNames];
  for (let index = 0; names.length < group.members; index += 1) {
    const base = memberPool[index % memberPool.length];
    const name = index < memberPool.length ? base : `${base} ${String.fromCharCode(65 + (Math.floor(index / memberPool.length) % 26))}.`;
    if (!names.includes(name)) names.push(name);
  }
  return names;
}

const CommunityContext = createContext<CommunityContextValue | null>(null);

export function CommunityProvider({ children }: PropsWithChildren) {
  const [now, setNow] = useState(0);
  const [groups, setGroups] = useState(initialGroups);
  const [listings, setListings] = useState(initialListings);
  const [allNotifications, setNotifications] = useState<AppNotification[]>([
    { id: 'n1', text: 'A new offer matches your request for soup.', time: 'Just now', read: false, listingId: 'offer-soup' },
    { id: 'n2', text: 'Your table saw offer has 2 people in line.', time: '24 min', read: false, listingId: 'offer-saw' },
    { id: 'n3', text: 'Nico sent you a message about your soup request.', time: '1 hr', read: false, listingId: 'wish-soup' },
  ]);
  const notifications = allNotifications.filter((item) => !item.recipient);
  const [rawConversations, setConversations] = useState(initialConversations);
  const [blockedPeople, setBlockedPeople] = useState<string[]>([]);
  const conversations = rawConversations.map((conversation) => ({ ...conversation, blocked: blockedPeople.includes(conversation.person) }));
  const [responsePositions, setResponsePositions] = useState<Record<string, number>>({});
  const [selectedGroupId, setSelectedGroupId] = useState('all');
  // Listings already seen per group, seeded so only the Garden tomatoes listing (Maple Street) starts unseen.
  const [seenIds, setSeenIds] = useState<Record<string, string[]>>(() => Object.fromEntries(initialGroups.map((group) => {
    const others = initialListings.filter((item) => !item.isMine && item.groupIds.includes(group.id));
    return [group.id, others.filter((item) => !(group.id === 'maple' && item.id === 'offer-tomatoes')).map((item) => item.id)];
  })));
  const [visitNew, setVisitNew] = useState<Record<string, string[]>>({});
  const unseenIn = (groupId: string) => listings.filter((item) => !item.isMine && item.groupIds.includes(groupId) && !(seenIds[groupId] ?? []).includes(item.id)).map((item) => item.id);
  const unseenCount = (groupId: string) => unseenIn(groupId).length;
  const viewGroup = (groupId: string, fresh: boolean) => {
    const unseen = unseenIn(groupId);
    if (!fresh && !unseen.length) return;
    setVisitNew((current) => ({ ...current, [groupId]: fresh ? unseen : [...new Set([...(current[groupId] ?? []), ...unseen])] }));
    if (unseen.length) setSeenIds((current) => ({ ...current, [groupId]: [...(current[groupId] ?? []), ...unseen] }));
  };
  const newListingIds = (groupId: string) => {
    const ids = new Set<string>();
    const scoped = groupId === 'all' ? groups.map((group) => group.id) : [groupId];
    scoped.forEach((id) => [...(visitNew[id] ?? []), ...unseenIn(id)].forEach((listingId) => ids.add(listingId)));
    return ids;
  };
  const [displayName, setDisplayName] = useState('Jamie Rivera');
  const [avatarUri, setAvatarUri] = useState<string | undefined>();
  const [emailNotifications, setEmailNotifications] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const initialTimer = setTimeout(refresh, 0);
    const interval = setInterval(refresh, 60_000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);
  const availableTags = (groupIds: string[]) => {
    const groupTags = listings
      .filter((listing) => listing.groupIds.some((groupId) => groupIds.includes(groupId)))
      .flatMap((listing) => listing.tags);
    return [...new Set([...builtInTags, ...groupTags])].sort((a, b) => a.localeCompare(b));
  };

  const addNotice = (text: string, listingId?: string, recipient?: string) => {
    setNotifications((current) => [{
      id: `notice-${Date.now()}-${Math.random()}`,
      text,
      time: 'Just now',
      read: false,
      listingId,
      recipient,
    }, ...current]);
  };

  const addListing = (draft: NewListing) => {
    const created: Listing = {
      ...draft,
      id: `listing-${Date.now()}`,
      owner: 'You',
      isMine: true,
      status: 'available',
      responses: 0,
    };
    const related = listings.filter((listing) =>
      getListingStatus(listing, now) !== 'completed' && getListingStatus(listing, now) !== 'expired' && listing.kind !== created.kind &&
      listing.isMine !== created.isMine &&
      listing.groupIds.some((groupId) => created.groupIds.includes(groupId)) &&
      listing.tags.some((tag) => created.tags.includes(tag))
    );

    setListings((current) => [created, ...current]);
    related.forEach((listing) => {
      addNotice(created.kind === 'offer'
        ? `Your offer may match ${listing.owner}'s request: ${listing.title}.`
        : `A new offer may match your request: ${created.title}.`, created.kind === 'offer' ? listing.id : created.id);
    });
  };

  const updateListing = (id: string, draft: NewListing) => {
    setListings((current) => current.map((listing) => listing.id === id
      ? { ...listing, ...draft }
      : listing));
  };

  const respondable = (listing?: Listing) => !!listing && !listing.isMine && listing.kind === 'offer'
    && !['completed', 'expired'].includes(getListingStatus(listing, now));
  const queuePositionFor = (listingId: string) => {
    const listing = listings.find((item) => item.id === listingId);
    return listing ? (listing.responses ?? 0) + 1 : 0;
  };

  // Opens (or reuses) the message thread with a pre-written draft; nothing is queued until it is sent.
  const beginResponse = (id: string) => {
    const listing = listings.find((item) => item.id === id);
    if (!respondable(listing) || !listing || responsePositions[id] || blockedPeople.includes(listing.owner)) return '';
    const draft = `Hi ${listing.owner}, I'm interested in “${listing.title}”. Is it still available?`;
    const existing = conversations.find((conversation) => conversation.person === listing.owner && conversation.subject === listing.title);
    if (existing) {
      setConversations((current) => current.map((conversation) => conversation.id === existing.id
        ? { ...conversation, listingId: id, pendingResponse: { draft } } : conversation));
      return existing.id;
    }
    const conversationId = `chat-response-${id}`;
    const groupName = groups.find((group) => listing.groupIds.includes(group.id))?.name ?? 'Shared group';
    setConversations((current) => [{
      id: conversationId, person: listing.owner, group: groupName, subject: listing.title,
      unread: 0, blocked: false, messages: [], listingId: id, pendingResponse: { draft },
    }, ...current]);
    return conversationId;
  };

  const confirmResponse = (conversationId: string, text: string) => {
    const cleanText = text.trim();
    const conversation = conversations.find((item) => item.id === conversationId);
    const listing = listings.find((item) => item.id === conversation?.listingId);
    if (!cleanText || !conversation?.pendingResponse || !listing || !respondable(listing) || responsePositions[listing.id]) return;
    const position = listing.responses + 1;
    setResponsePositions((current) => ({ ...current, [listing.id]: position }));
    setListings((current) => current.map((item) => item.id === listing.id
      ? { ...item, status: 'pending', responses: item.responses + 1, responders: [...(item.responders ?? []), 'You'] }
      : item));
    setConversations((current) => current.map((item) => item.id === conversationId
      ? { ...item, pendingResponse: undefined, messages: [...item.messages, { id: `msg-${Date.now()}`, text: cleanText, mine: true, time: 'Now' }] }
      : item));
    addNotice(`You are #${position} in line for “${listing.title}”.`, listing.id);
  };

  const cancelResponse = (conversationId: string) => {
    setConversations((current) => current.flatMap((item) => {
      if (item.id !== conversationId) return [item];
      return item.messages.length ? [{ ...item, pendingResponse: undefined }] : [];
    }));
  };

  // Other members' notifications are stored by recipient and stay private to them; the owner gets a confirmation.
  const notifyResponders = (listing: Listing | undefined, linkable: boolean) => {
    const responders = [...new Set(listing?.responders ?? [])].filter((person) => person !== 'You');
    if (!listing || !responders.length) return;
    responders.forEach((person) => addNotice(`${displayName} removed “${listing.title}”.`, linkable ? listing.id : undefined, person));
    addNotice(`${responders.length} ${responders.length === 1 ? 'person was' : 'people were'} notified that “${listing.title}” was removed.`, linkable ? listing.id : undefined);
  };

  const completeListing = (id: string) => {
    const listing = listings.find((item) => item.id === id && item.isMine);
    if (listing && listing.status !== 'completed') notifyResponders(listing, true);
    setListings((current) => current.map((item) => item.id === id ? { ...item, status: 'completed' } : item));
  };
  const reactivateListing = (id: string) => setListings((current) => current.map((item) => item.id === id ? { ...item, status: 'available', expires: undefined, expiresAt: undefined, responses: 0, acceptedCount: 0, responders: [] } : item));
  const deleteListing = (id: string) => {
    const listing = listings.find((item) => item.id === id && item.isMine);
    if (listing && listing.status !== 'completed') notifyResponders(listing, false);
    setListings((current) => current.filter((item) => item.id !== id));
  };

  const sendOfferMessage = (wishId: string, offerId?: string) => {
    const wish = listings.find((listing) => listing.id === wishId && listing.kind === 'wish' && !listing.isMine && getListingStatus(listing, now) !== 'completed' && getListingStatus(listing, now) !== 'expired');
    if (!wish) return;
    const offer = listings.find((listing) => listing.id === offerId && listing.kind === 'offer');
    const subject = `${offer?.title ?? 'Offer'} → ${wish.title}`;
    if (conversations.some((conversation) => conversation.person === wish.owner && conversation.subject === subject)) return;
    if (blockedPeople.includes(wish.owner)) return;
    const id = `chat-${Date.now()}`;
    setConversations((current) => [{
      id,
      person: wish.owner,
      group: groups.find((group) => wish.groupIds.includes(group.id))?.name ?? 'Shared group',
      subject,
      unread: 0,
      blocked: false,
      messages: [{ id: `${id}-1`, text: `Hi! I may be able to help with “${wish.title}”${offer ? ` using “${offer.title}”` : ''}.`, mine: true, time: 'Just now' }],
    }, ...current]);
    addNotice(`Message sent about “${wish.title}”.`, wish.id);
  };

  const markConversationRead = (id: string) => setConversations((current) => current.some((item) => item.id === id && item.unread) ? current.map((item) => item.id === id ? { ...item, unread: 0 } : item) : current);

  const startConversation = (person: string, group: string) => {
    const existing = conversations.find((conversation) => conversation.person === person && conversation.group === group);
    if (existing) return existing.blocked ? '' : existing.id;
    const id = `chat-${Date.now()}`;
    setConversations((current) => [{
      id,
      person,
      group,
      subject: 'New conversation',
      unread: 0,
      blocked: false,
      messages: [],
    }, ...current]);
    return id;
  };

  const markNotificationsRead = () => setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  const deleteNotifications = (ids: string[]) => setNotifications((current) => current.filter((item) => !ids.includes(item.id)));
  const createGroup = (name: string, canInvite: boolean, description?: string, rules?: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const group = { id: `group-${Date.now()}`, name: cleanName, members: 1, color: '#477c66', canInvite, isCreator: true, creator: 'You', description: description?.trim() || 'A private group you started.', rules: rules?.trim() || defaultGroupRules, memberNames: ['You'] };
    setGroups((current) => [...current, group]);
    setSelectedGroupId(group.id);
  };
  const removeGroupFromListings = (id: string) => setListings((current) => current.map((item) => {
    if (!item.groupIds.includes(id)) return item;
    const groupIds = item.groupIds.filter((groupId) => groupId !== id);
    return { ...item, groupIds, status: groupIds.length || item.status === 'completed' ? item.status : 'completed' };
  }));
  const leaveGroup = (id: string) => {
    const group = groups.find((item) => item.id === id);
    if (!group || group.isCreator) return;
    removeGroupFromListings(id);
    setGroups((current) => current.filter((item) => item.id !== id));
    setSelectedGroupId((current) => current === id ? 'all' : current);
    addNotice(`You left ${group.name}.`);
  };
  const deleteGroup = (id: string) => {
    const group = groups.find((item) => item.id === id);
    if (!group?.isCreator) return;
    const members = group.memberNames.filter((person) => person !== 'You');
    members.forEach((person) => addNotice(`${displayName} deleted the group ${group.name}. Your active listings shared only there were archived.`, undefined, person));
    removeGroupFromListings(id);
    setGroups((current) => current.filter((item) => item.id !== id));
    setSelectedGroupId((current) => current === id ? 'all' : current);
    addNotice(`You deleted ${group.name}.${members.length ? ` ${members.length} ${members.length === 1 ? 'member was' : 'members were'} notified.` : ''}`);
  };
  const inviteGroup = (code: string) => code.trim().toUpperCase() === 'GARDEN-42' ? gardenGroup : undefined;
  const previewInvite = (code: string) => {
    const group = inviteGroup(code);
    return group ? { name: group.name, rules: group.rules, alreadyJoined: groups.some((item) => item.id === group.id) } : undefined;
  };
  const joinByInviteCode = (code: string) => {
    const group = inviteGroup(code);
    if (!group || groups.some((item) => item.id === group.id)) return undefined;
    setGroups((current) => [...current, group]);
    group.memberNames.filter((person) => person !== 'You').forEach((person) => addNotice(`${displayName} joined ${group.name}.`, undefined, person));
    return group.id;
  };
  const setGroupInviteMode = (id: string, canInvite: boolean) => setGroups((current) => current.map((group) => group.id === id && group.isCreator ? { ...group, canInvite } : group));
  const updateProfile = (name: string) => setDisplayName(name.trim() || displayName);
  const updateNotificationPreferences = (email: boolean, push: boolean) => {
    setEmailNotifications(email);
    setPushNotifications(push);
  };
  const sendMessage = (conversationId: string, text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    setConversations((current) => current.map((conversation) => conversation.id === conversationId
      ? { ...conversation, messages: [...conversation.messages, { id: `msg-${Date.now()}`, text: cleanText, mine: true, time: 'Now' }] }
      : conversation));
  };
  const blockPerson = (name: string) => setBlockedPeople((current) => current.includes(name) ? current : [...current, name]);
  const unblockPerson = (name: string) => setBlockedPeople((current) => current.filter((item) => item !== name));

  return (
    <CommunityContext.Provider value={{
      groups, listings, notifications, conversations, responsePositions, now, selectedGroupId, displayName, avatarUri, setAvatarUri,
      emailNotifications, pushNotifications, availableTags, setSelectedGroupId, unseenCount, viewGroup, newListingIds, addListing,
      updateListing,
      beginResponse, confirmResponse, cancelResponse, queuePositionFor, completeListing, reactivateListing, deleteListing,
      sendOfferMessage, markConversationRead, startConversation, markNotificationsRead, deleteNotifications,
      createGroup, leaveGroup, deleteGroup, previewInvite, joinByInviteCode, setGroupInviteMode, updateProfile,
      updateNotificationPreferences, sendMessage, blockedPeople, blockPerson, unblockPerson,
    }}>
      {children}
    </CommunityContext.Provider>
  );
}

export function useCommunity() {
  const context = useContext(CommunityContext);
  if (!context) throw new Error('useCommunity must be used within CommunityProvider');
  return context;
}