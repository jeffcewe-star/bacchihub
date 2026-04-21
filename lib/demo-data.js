export const DEMO_USERS = [
  { id: 'u-jeff', full_name: 'Jeff', role: 'Driftansvarig', skills: ['AV', 'Schema', 'Drift'], is_active: true },
  { id: 'u-alice', full_name: 'Alice', role: 'Event & service', skills: ['Service', 'Front of House'], is_active: true },
  { id: 'u-ee', full_name: 'Exit/Enter', role: 'Café & entré', skills: ['Kaffe', 'Påfyllning'], is_active: true },
  { id: 'u-tech', full_name: 'Teknikgruppen', role: 'Teknik', skills: ['Skärmar', 'Ljud', 'Apple TV'], is_active: true },
];

export const DEMO_CLIENTS = [
  { id: 'c-1', name: 'Nordisk Partner AB', company_type: 'Företag', notes: 'Återkommande företagskund', created_at: '2026-04-21T09:00:00Z' },
  { id: 'c-2', name: 'Söder Event Collective', company_type: 'Byrå', notes: 'Behöver ofta AV och lounge-möblering', created_at: '2026-04-20T09:00:00Z' },
];

export const DEMO_CONTACTS = [
  { id: 'ct-1', client_id: 'c-1', name: 'Anna Holm', email: 'anna@nordiskpartner.se', phone: '0700000001', role: 'Projektledare', created_at: '2026-04-21T09:15:00Z' },
  { id: 'ct-2', client_id: 'c-2', name: 'Mikael Sund', email: 'mikael@soderevent.se', phone: '0700000002', role: 'Producent', created_at: '2026-04-20T09:15:00Z' },
];

export const DEMO_DEALS = [
  { id: 'd-1', client_id: 'c-1', title: 'Sommarmingel juni', stage: 'Offert', value: 25000, event_date: '2026-06-12T17:00:00Z', guest_count: 50, status: 'Öppen', created_at: '2026-04-21T10:00:00Z' },
  { id: 'd-2', client_id: 'c-2', title: 'Produktpresentation', stage: 'Bekräftad', value: 42000, event_date: '2026-05-08T08:30:00Z', guest_count: 70, status: 'Öppen', created_at: '2026-04-21T10:10:00Z' },
];

export const DEMO_ROOMS = [
  { id: 'r-1', name: 'Bacchfickan', capacity: 60, location: 'Övre våningen', qr_slug: 'bacchfickan', notes: 'Tyst coworking eller mindre event', created_at: '2026-04-21T08:00:00Z' },
  { id: 'r-2', name: 'Forummet', capacity: 90, location: 'Övre våningen', qr_slug: 'forummet', notes: 'Flexyta för större sittningar', created_at: '2026-04-21T08:10:00Z' },
  { id: 'r-3', name: 'Loftet', capacity: 35, location: 'Entréplan', qr_slug: 'loftet', notes: 'Mindre möten och lugnare coworking', created_at: '2026-04-21T08:20:00Z' },
];

export const DEMO_ASSETS = [
  { id: 'a-1', name: 'Apple TV 1', asset_type: 'Apple TV', room_id: 'r-1', status: 'Aktiv', notes: 'Standard Apple TV för Bacchfickan', created_at: '2026-04-21T08:30:00Z' },
  { id: 'a-2', name: 'Mikrofonpaket A', asset_type: 'Mikrofon', room_id: 'r-2', status: 'Aktiv', notes: '2 trådlösa handmickar', created_at: '2026-04-21T08:40:00Z' },
  { id: 'a-3', name: 'Skärm 75 tum', asset_type: 'Skärm', room_id: 'r-2', status: 'Aktiv', notes: 'Fast monterad display', created_at: '2026-04-21T08:50:00Z' },
];

export const DEMO_KNOWLEDGE = [
  { id: 'k-1', title: 'Apple TV – snabb uppkoppling', category: 'Teknik', body: '1. Välj rätt input. 2. Starta Apple TV. 3. Kontrollera AirPlay-namn. 4. Testa ljud.', tags: ['apple-tv', 'teknik', 'skärm'], linked_event_format: 'presentation', linked_asset_type: 'Apple TV', created_at: '2026-04-21T07:00:00Z' },
  { id: 'k-2', title: 'Möblering för 50 personer', category: 'Möblering', body: 'Biosittning 5 x 10 stolar, fri sikt mot båda skärmarna, gångstråk till vänster.', tags: ['50-personer', 'möblering', 'presentation'], linked_event_format: 'presentation', linked_asset_type: null, created_at: '2026-04-21T07:10:00Z' },
  { id: 'k-3', title: 'Servering buffet 40–70 gäster', category: 'Servering', body: '2 serveringsstationer, vattenstation separat, avdukning startar 15 min efter huvudrush.', tags: ['buffet', 'servering', '50-personer'], linked_event_format: 'middag', linked_asset_type: null, created_at: '2026-04-21T07:20:00Z' },
  { id: 'k-4', title: 'Två mikrofoner – standardsetup', category: 'Teknik', body: 'Slå på mottagare, kontrollera batteri, gör soundcheck i båda zonerna.', tags: ['mikrofon', 'teknik'], linked_event_format: 'presentation', linked_asset_type: 'Mikrofon', created_at: '2026-04-21T07:25:00Z' },
];

export const DEMO_DOC_LINKS = [
  { id: 'doc-1', title: 'Teknikmanualer', category: 'Drive', url: 'https://drive.google.com/', description: 'Samlad mapp för teknikmanualer', created_at: '2026-04-21T07:40:00Z' },
  { id: 'doc-2', title: 'Eventbriefs', category: 'Drive', url: 'https://drive.google.com/', description: 'Eventspecifika körscheman', created_at: '2026-04-21T07:45:00Z' },
];

export const DEMO_EVENTS = [
  {
    id: 'e-1',
    deal_id: 'd-2',
    client_id: 'c-2',
    room_id: 'r-2',
    title: 'Produktpresentation maj',
    start_at: '2026-05-08T08:30:00Z',
    end_at: '2026-05-08T13:00:00Z',
    guest_count: 70,
    event_format: 'presentation',
    catering: 'buffet',
    screen_count: 2,
    microphone_count: 2,
    needs_apple_tv: true,
    status: 'Planeras',
    tags: ['presentation', 'apple-tv', '50-personer'],
    playbook: [
      'Ställ i ordning två skärmar och testa Apple TV.',
      'Lägg upp biosittning och gångstråk för 70 personer.',
      'Två mikrofoner ska vara laddade och soundcheckade.',
      'Bygg buffetflöde med separat vattenstation.',
    ],
    created_at: '2026-04-21T11:00:00Z',
  },
];

export const DEMO_ASSIGNMENTS = [
  { id: 'as-1', event_id: 'e-1', profile_id: 'u-jeff', role: 'Eventansvarig', shift_start: '2026-05-08T07:30:00Z', shift_end: '2026-05-08T14:30:00Z', created_at: '2026-04-21T11:10:00Z' },
  { id: 'as-2', event_id: 'e-1', profile_id: 'u-tech', role: 'Teknik', shift_start: '2026-05-08T07:45:00Z', shift_end: '2026-05-08T12:00:00Z', created_at: '2026-04-21T11:12:00Z' },
];

export const DEMO_TASKS = [
  { id: 't-1', event_id: 'e-1', title: 'Sätt upp två skärmar', description: 'Testa bild på båda skärmarna', area: 'Teknik', priority: 'Hög', status: 'Öppen', assigned_to: 'u-tech', due_at: '2026-05-08T08:00:00Z', playbook_ref: 'screen-setup', created_at: '2026-04-21T11:20:00Z' },
  { id: 't-2', event_id: 'e-1', title: 'Möblera biosittning för 70', description: 'Fritt gångstråk åt vänster', area: 'Forummet', priority: 'Medel', status: 'Öppen', assigned_to: 'u-jeff', due_at: '2026-05-08T08:00:00Z', playbook_ref: 'layout-70', created_at: '2026-04-21T11:25:00Z' },
];

export const DEMO_WORK_ORDERS = [
  { id: 'w-1', event_id: null, room_id: 'r-1', asset_id: 'a-1', title: 'Apple TV tappar nätverk', description: 'Behöver felsökas innan nästa presentation', area: 'Teknik', priority: 'Hög', status: 'Öppen', assigned_to: 'u-tech', due_at: '2026-04-25T12:00:00Z', source: 'Drift', created_at: '2026-04-21T12:00:00Z' },
];

export const DEMO_PUBLIC_REPORTS = [
  { id: 'pr-1', room_id: 'r-3', room_slug: 'loftet', title: 'Smutsigt bord', description: 'Bordet i hörnet behöver torkas av', reporter_name: 'Gäst', reporter_email: '', status: 'Ny', created_at: '2026-04-21T12:10:00Z' },
];

export const DEMO_NOTIFICATIONS = [
  { id: 'n-1', title: 'Ny arbetsorder', body: 'Apple TV tappar nätverk i Bacchfickan', kind: 'work_order', read: false, link: 'workorders', created_at: '2026-04-21T12:30:00Z' },
  { id: 'n-2', title: 'Kommande event', body: 'Produktpresentation maj kräver två skärmar och två mikrofoner', kind: 'event', read: false, link: 'events', created_at: '2026-04-21T12:35:00Z' },
];
