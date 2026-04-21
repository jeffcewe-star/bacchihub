"use client";

import { useCallback, useMemo, useState } from 'react';
import {
  Bell,
  Briefcase,
  CalendarRange,
  CheckSquare,
  CircleAlert,
  CircleGauge,
  FolderKanban,
  HardDrive,
  LogOut,
  NotebookText,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  SquareKanban,
  Users,
} from 'lucide-react';
import AuthGate from '@/components/auth-gate';
import { useSession } from '@/hooks/use-session';
import { useTable } from '@/hooks/use-table';
import {
  DEMO_ASSIGNMENTS,
  DEMO_ASSETS,
  DEMO_CLIENTS,
  DEMO_CONTACTS,
  DEMO_DEALS,
  DEMO_DOC_LINKS,
  DEMO_EVENTS,
  DEMO_KNOWLEDGE,
  DEMO_NOTIFICATIONS,
  DEMO_PUBLIC_REPORTS,
  DEMO_ROOMS,
  DEMO_TASKS,
  DEMO_USERS,
  DEMO_WORK_ORDERS,
} from '@/lib/demo-data';
import { openGoogleCalendar, downloadIcs, generateEventTags, generatePlaybook, stageColor } from '@/lib/platform-helpers';
import { getPlatformClient, isSupabaseConfigured } from '@/lib/supabase-browser';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: CircleGauge },
  { id: 'crm', label: 'CRM', icon: Briefcase },
  { id: 'events', label: 'Events', icon: FolderKanban },
  { id: 'calendar', label: 'Kalender', icon: CalendarRange },
  { id: 'ops', label: 'Drift', icon: CheckSquare },
  { id: 'workorders', label: 'Arbetsordrar', icon: SquareKanban },
  { id: 'rooms', label: 'Rum & Assets', icon: QrCode },
  { id: 'knowledge', label: 'Lathundar', icon: NotebookText },
  { id: 'notifications', label: 'Notifieringar', icon: Bell },
  { id: 'settings', label: 'Inställningar', icon: HardDrive },
];

function card(title, children, subtitle, right) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>{title}</h3>
          {subtitle ? <p className="muted">{subtitle}</p> : null}
        </div>
        {right || null}
      </div>
      {children}
    </section>
  );
}

function Input({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Stat({ label, value, hint }) {
  return (
    <div className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{hint}</span>
    </div>
  );
}

function SectionEmpty({ text }) {
  return <div className="empty-box">{text}</div>;
}

export default function PlatformApp() {
  const { session, loading, demoMode } = useSession();
  const [tab, setTab] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const users = useTable('profiles', DEMO_USERS);
  const clients = useTable('clients', DEMO_CLIENTS);
  const contacts = useTable('contacts', DEMO_CONTACTS);
  const deals = useTable('deals', DEMO_DEALS);
  const rooms = useTable('rooms', DEMO_ROOMS);
  const assets = useTable('assets', DEMO_ASSETS);
  const knowledge = useTable('knowledge_articles', DEMO_KNOWLEDGE);
  const docsLinks = useTable('doc_links', DEMO_DOC_LINKS);
  const events = useTable('events', DEMO_EVENTS);
  const assignments = useTable('event_staff_assignments', DEMO_ASSIGNMENTS);
  const tasks = useTable('tasks', DEMO_TASKS);
  const workOrders = useTable('work_orders', DEMO_WORK_ORDERS);
  const publicReports = useTable('public_reports', DEMO_PUBLIC_REPORTS);
  const notifications = useTable('notifications', DEMO_NOTIFICATIONS);

  const [clientForm, setClientForm] = useState({ name: '', company_type: 'Företag', notes: '' });
  const [dealForm, setDealForm] = useState({ client_id: '', title: '', stage: 'Lead', value: 0, event_date: '', guest_count: 20, status: 'Öppen' });
  const [contactForm, setContactForm] = useState({ client_id: '', name: '', email: '', phone: '', role: '' });
  const [eventForm, setEventForm] = useState({ deal_id: '', client_id: '', room_id: '', title: '', start_at: '', end_at: '', guest_count: 50, event_format: 'presentation', catering: 'buffet', screen_count: 2, microphone_count: 2, needs_apple_tv: true, status: 'Planeras' });
  const [assignmentForm, setAssignmentForm] = useState({ event_id: '', profile_id: '', role: 'Eventansvarig', shift_start: '', shift_end: '' });
  const [taskForm, setTaskForm] = useState({ event_id: '', title: '', description: '', area: 'Teknik', priority: 'Medel', status: 'Öppen', assigned_to: '', due_at: '' });
  const [workOrderForm, setWorkOrderForm] = useState({ event_id: '', room_id: '', asset_id: '', title: '', description: '', area: 'Teknik', priority: 'Medel', status: 'Öppen', assigned_to: '', due_at: '' });
  const [roomForm, setRoomForm] = useState({ name: '', capacity: 20, location: '', qr_slug: '', notes: '' });
  const [assetForm, setAssetForm] = useState({ name: '', asset_type: 'Apple TV', room_id: '', status: 'Aktiv', notes: '' });
  const [knowledgeForm, setKnowledgeForm] = useState({ title: '', category: 'Teknik', body: '', tags: '', linked_event_format: '', linked_asset_type: '' });
  const [docForm, setDocForm] = useState({ title: '', category: 'Drive', url: '', description: '' });

  const allEvents = events.items;
  const allDeals = deals.items;
  const allClients = clients.items;
  const allUsers = users.items;
  const allRooms = rooms.items;
  const allAssets = assets.items;
  const allKnowledge = knowledge.items;
  const allDocs = docsLinks.items;
  const allTasks = tasks.items;
  const allWorkOrders = workOrders.items;
  const allAssignments = assignments.items;
  const allNotifications = notifications.items;
  const allReports = publicReports.items;

  const dashboardStats = useMemo(() => {
    const openDeals = allDeals.filter((item) => item.status !== 'Stängd').length;
    const upcomingEvents = allEvents.filter((item) => new Date(item.start_at) >= new Date()).length;
    const openTasks = allTasks.filter((item) => item.status !== 'Klar').length;
    const openWorkOrders = allWorkOrders.filter((item) => item.status !== 'Klar').length;
    const unreadNotifications = allNotifications.filter((item) => !item.read).length;
    return { openDeals, upcomingEvents, openTasks, openWorkOrders, unreadNotifications };
  }, [allDeals, allEvents, allTasks, allWorkOrders, allNotifications]);

  const filteredEvents = useMemo(() => {
    if (!search) return allEvents;
    return allEvents.filter((item) => `${item.title} ${item.event_format} ${item.status}`.toLowerCase().includes(search.toLowerCase()));
  }, [allEvents, search]);

  const matchedKnowledge = useCallback((event) => {
    return allKnowledge.filter((article) => {
      const tags = article.tags || [];
      const eventTags = event.tags || [];
      const tagMatch = tags.some((tag) => eventTags.includes(tag));
      const formatMatch = article.linked_event_format && article.linked_event_format === event.event_format;
      const assetMatch = article.linked_asset_type && (
        (article.linked_asset_type === 'Apple TV' && event.needs_apple_tv) ||
        (article.linked_asset_type === 'Mikrofon' && event.microphone_count > 0)
      );
      return tagMatch || formatMatch || assetMatch;
    });
  }, [allKnowledge]);

  const pushNotification = useCallback(async (title, body, link = 'dashboard', kind = 'info') => {
    await notifications.insert({ title, body, link, kind, read: false });
  }, [notifications]);

  const setSaved = useCallback((text) => {
    setStatusMessage(text);
    window.clearTimeout(window.__bacchiToast);
    window.__bacchiToast = window.setTimeout(() => setStatusMessage(''), 2800);
  }, []);

  async function handleSignOut() {
    if (isSupabaseConfigured()) {
      const supabase = getPlatformClient();
      await supabase.auth.signOut();
    } else {
      setSaved('Demo mode – ingen riktig inloggning att logga ut från.');
    }
  }

  async function createClient(e) {
    e.preventDefault();
    await clients.insert(clientForm);
    setClientForm({ name: '', company_type: 'Företag', notes: '' });
    setSaved('Kund skapad.');
    await pushNotification('Ny kund', `${clientForm.name} lades till i CRM.`, 'crm', 'crm');
  }

  async function createContact(e) {
    e.preventDefault();
    await contacts.insert(contactForm);
    setContactForm({ client_id: '', name: '', email: '', phone: '', role: '' });
    setSaved('Kontakt skapad.');
  }

  async function createDeal(e) {
    e.preventDefault();
    await deals.insert({ ...dealForm, value: Number(dealForm.value), guest_count: Number(dealForm.guest_count) });
    setDealForm({ client_id: '', title: '', stage: 'Lead', value: 0, event_date: '', guest_count: 20, status: 'Öppen' });
    setSaved('Deal skapad.');
    await pushNotification('Ny deal', `${dealForm.title} skapades i ${dealForm.stage}.`, 'crm', 'deal');
  }

  async function convertDealToEvent(deal) {
    const payload = {
      deal_id: deal.id,
      client_id: deal.client_id,
      room_id: allRooms[0]?.id || null,
      title: deal.title,
      start_at: deal.event_date,
      end_at: new Date(new Date(deal.event_date).getTime() + 3 * 60 * 60 * 1000).toISOString(),
      guest_count: deal.guest_count,
      event_format: 'presentation',
      catering: 'buffet',
      screen_count: 2,
      microphone_count: 2,
      needs_apple_tv: true,
      status: 'Planeras',
    };
    const tags = generateEventTags(payload);
    const playbook = generatePlaybook(payload);
    await events.insert({ ...payload, tags, playbook });
    await deals.update(deal.id, { stage: 'Bekräftad' });
    setSaved('Deal konverterad till event.');
    await pushNotification('Deal → Event', `${deal.title} konverterades till ett event.`, 'events', 'event');
    setTab('events');
  }

  async function createEvent(e) {
    e.preventDefault();
    const payload = {
      ...eventForm,
      guest_count: Number(eventForm.guest_count),
      screen_count: Number(eventForm.screen_count),
      microphone_count: Number(eventForm.microphone_count),
    };
    const tags = generateEventTags(payload);
    const playbook = generatePlaybook(payload);
    await events.insert({ ...payload, tags, playbook });
    setEventForm({ deal_id: '', client_id: '', room_id: '', title: '', start_at: '', end_at: '', guest_count: 50, event_format: 'presentation', catering: 'buffet', screen_count: 2, microphone_count: 2, needs_apple_tv: true, status: 'Planeras' });
    setSaved('Event skapat med playbook.');
    await pushNotification('Nytt event', `${payload.title} skapades med auto-playbook.`, 'events', 'event');
  }

  async function createAssignment(e) {
    e.preventDefault();
    await assignments.insert(assignmentForm);
    setAssignmentForm({ event_id: '', profile_id: '', role: 'Eventansvarig', shift_start: '', shift_end: '' });
    setSaved('Pass skapat.');
  }

  async function createTask(e) {
    e.preventDefault();
    await tasks.insert(taskForm);
    setTaskForm({ event_id: '', title: '', description: '', area: 'Teknik', priority: 'Medel', status: 'Öppen', assigned_to: '', due_at: '' });
    setSaved('Driftpunkt skapad.');
  }

  async function createWorkOrder(e) {
    e.preventDefault();
    await workOrders.insert(workOrderForm);
    setWorkOrderForm({ event_id: '', room_id: '', asset_id: '', title: '', description: '', area: 'Teknik', priority: 'Medel', status: 'Öppen', assigned_to: '', due_at: '' });
    setSaved('Arbetsorder skapad.');
    await pushNotification('Ny arbetsorder', workOrderForm.title, 'workorders', 'work_order');
  }

  async function createRoom(e) {
    e.preventDefault();
    await rooms.insert(roomForm);
    setRoomForm({ name: '', capacity: 20, location: '', qr_slug: '', notes: '' });
    setSaved('Rum skapat.');
  }

  async function createAsset(e) {
    e.preventDefault();
    await assets.insert(assetForm);
    setAssetForm({ name: '', asset_type: 'Apple TV', room_id: '', status: 'Aktiv', notes: '' });
    setSaved('Asset skapad.');
  }

  async function createKnowledge(e) {
    e.preventDefault();
    await knowledge.insert({
      ...knowledgeForm,
      tags: knowledgeForm.tags.split(',').map((item) => item.trim()).filter(Boolean),
    });
    setKnowledgeForm({ title: '', category: 'Teknik', body: '', tags: '', linked_event_format: '', linked_asset_type: '' });
    setSaved('Lathund skapad.');
  }

  async function createDocLink(e) {
    e.preventDefault();
    await docsLinks.insert(docForm);
    setDocForm({ title: '', category: 'Drive', url: '', description: '' });
    setSaved('Dokumentlänk skapad.');
  }

  async function markNotificationRead(item) {
    await notifications.update(item.id, { read: true });
  }

  async function promoteReport(report) {
    await workOrders.insert({
      event_id: null,
      room_id: report.room_id,
      asset_id: null,
      title: report.title,
      description: report.description,
      area: 'Rum',
      priority: 'Medel',
      status: 'Öppen',
      assigned_to: allUsers[0]?.id || null,
      due_at: null,
      source: 'Publik QR-rapport',
    });
    await publicReports.update(report.id, { status: 'Omvandlad till arbetsorder' });
    setSaved('Rapport omvandlad till arbetsorder.');
  }

  const shell = (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Bacchi Syre</p>
          <h1>Platform V3 Online</h1>
          <p className="muted small">CRM + EventOS + schema + drift + arbetsordrar + lathundar</p>
        </div>

        <nav className="sidebar-nav">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button key={item.id} className={`nav-btn ${active ? 'active' : ''}`} onClick={() => setTab(item.id)}>
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="tiny-box">
            <strong>{demoMode ? 'Demo mode' : 'Online mode'}</strong>
            <p>{demoMode ? 'Appen använder lokal lagring.' : 'Supabase och realtid är aktiverat när miljövariablerna finns.'}</p>
          </div>
          <button className="secondary-btn" onClick={handleSignOut}><LogOut size={16} /> Logga ut</button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h2>Operativt nav</h2>
            <p className="muted">Knyt ihop kund, event, schema, teknik, drift och kunskap i samma system.</p>
          </div>
          <div className="topbar-actions">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Sök event…" />
            <button className="secondary-btn" onClick={() => { users.load(); clients.load(); contacts.load(); deals.load(); rooms.load(); assets.load(); knowledge.load(); docsLinks.load(); events.load(); assignments.load(); tasks.load(); workOrders.load(); publicReports.load(); notifications.load(); setSaved('Data uppdaterad.'); }}><RefreshCw size={16} /> Uppdatera</button>
          </div>
        </header>

        {statusMessage ? <div className="toast">{statusMessage}</div> : null}

        {tab === 'dashboard' && (
          <div className="stack-lg">
            <div className="stats-grid">
              <Stat label="Öppna deals" value={dashboardStats.openDeals} hint="Pipeline just nu" />
              <Stat label="Kommande event" value={dashboardStats.upcomingEvents} hint="Framåt i kalendern" />
              <Stat label="Öppna driftpunkter" value={dashboardStats.openTasks} hint="Behöver göras" />
              <Stat label="Öppna arbetsordrar" value={dashboardStats.openWorkOrders} hint="Fel och avvikelser" />
              <Stat label="Olästa notifieringar" value={dashboardStats.unreadNotifications} hint="Intern feed" />
            </div>

            <div className="grid-2">
              {card('Kommande event', filteredEvents.length ? (
                <div className="list-card-stack">
                  {filteredEvents.slice(0, 5).map((event) => {
                    const client = allClients.find((item) => item.id === event.client_id);
                    return (
                      <div key={event.id} className="list-card">
                        <div>
                          <strong>{event.title}</strong>
                          <p className="muted">{client?.name || 'Okänd kund'} · {new Date(event.start_at).toLocaleString('sv-SE')}</p>
                          <div className="tag-row">
                            <span className="tag tag-slate">{event.event_format}</span>
                            <span className="tag tag-slate">{event.guest_count} gäster</span>
                            {event.needs_apple_tv ? <span className="tag tag-blue">Apple TV</span> : null}
                          </div>
                        </div>
                        <div className="actions-inline">
                          <button className="secondary-btn" onClick={() => downloadIcs(event)}><Save size={16} /> .ics</button>
                          <button className="secondary-btn" onClick={() => openGoogleCalendar(event)}><CalendarRange size={16} /> Google</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <SectionEmpty text="Inga event hittades." />, 'Event, kalenderexport och snabböverblick')}

              {card('Senaste notifieringar', allNotifications.length ? (
                <div className="list-card-stack">
                  {allNotifications.slice(0, 6).map((note) => (
                    <button key={note.id} className={`list-card list-card-button ${note.read ? '' : 'unread'}`} onClick={() => markNotificationRead(note)}>
                      <div>
                        <strong>{note.title}</strong>
                        <p className="muted">{note.body}</p>
                      </div>
                      {!note.read ? <span className="tag tag-red">Ny</span> : <span className="tag tag-slate">Läst</span>}
                    </button>
                  ))}
                </div>
              ) : <SectionEmpty text="Inga notifieringar än." />, 'CRM, events, drift och publika rapporter')}
            </div>
          </div>
        )}

        {tab === 'crm' && (
          <div className="stack-lg">
            <div className="grid-3">
              {card('Skapa kund', (
                <form className="stack" onSubmit={createClient}>
                  <Input label="Kundnamn"><input value={clientForm.name} onChange={(e) => setClientForm((p) => ({ ...p, name: e.target.value }))} required /></Input>
                  <Input label="Typ"><select value={clientForm.company_type} onChange={(e) => setClientForm((p) => ({ ...p, company_type: e.target.value }))}><option>Företag</option><option>Byrå</option><option>Privat</option></select></Input>
                  <Input label="Anteckning"><textarea value={clientForm.notes} onChange={(e) => setClientForm((p) => ({ ...p, notes: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit"><Plus size={16} /> Lägg till kund</button>
                </form>
              ))}

              {card('Skapa kontakt', (
                <form className="stack" onSubmit={createContact}>
                  <Input label="Kund"><select value={contactForm.client_id} onChange={(e) => setContactForm((p) => ({ ...p, client_id: e.target.value }))} required><option value="">Välj kund</option>{allClients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Namn"><input value={contactForm.name} onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))} required /></Input>
                  <Input label="E-post"><input type="email" value={contactForm.email} onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))} /></Input>
                  <Input label="Telefon"><input value={contactForm.phone} onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))} /></Input>
                  <Input label="Roll"><input value={contactForm.role} onChange={(e) => setContactForm((p) => ({ ...p, role: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Skapa kontakt</button>
                </form>
              ))}

              {card('Skapa deal', (
                <form className="stack" onSubmit={createDeal}>
                  <Input label="Kund"><select value={dealForm.client_id} onChange={(e) => setDealForm((p) => ({ ...p, client_id: e.target.value }))} required><option value="">Välj kund</option>{allClients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Titel"><input value={dealForm.title} onChange={(e) => setDealForm((p) => ({ ...p, title: e.target.value }))} required /></Input>
                  <Input label="Steg"><select value={dealForm.stage} onChange={(e) => setDealForm((p) => ({ ...p, stage: e.target.value }))}><option>Lead</option><option>Offert</option><option>Bekräftad</option><option>Förlorad</option></select></Input>
                  <Input label="Värde (SEK)"><input type="number" value={dealForm.value} onChange={(e) => setDealForm((p) => ({ ...p, value: e.target.value }))} /></Input>
                  <Input label="Eventdatum"><input type="datetime-local" value={dealForm.event_date} onChange={(e) => setDealForm((p) => ({ ...p, event_date: e.target.value }))} /></Input>
                  <Input label="Gästantal"><input type="number" value={dealForm.guest_count} onChange={(e) => setDealForm((p) => ({ ...p, guest_count: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Skapa deal</button>
                </form>
              ))}
            </div>

            {card('Kunder, kontakter och deals', (
              <div className="grid-2">
                <div className="list-card-stack">
                  {allClients.map((client) => {
                    const linkedContacts = contacts.items.filter((item) => item.client_id === client.id);
                    const linkedDeals = allDeals.filter((item) => item.client_id === client.id);
                    return (
                      <div key={client.id} className="list-card">
                        <div>
                          <strong>{client.name}</strong>
                          <p className="muted">{client.company_type}</p>
                          <p>{client.notes}</p>
                          <div className="tag-row">
                            <span className="tag tag-slate">{linkedContacts.length} kontakter</span>
                            <span className="tag tag-slate">{linkedDeals.length} deals</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="list-card-stack">
                  {allDeals.map((deal) => {
                    const client = allClients.find((item) => item.id === deal.client_id);
                    return (
                      <div key={deal.id} className="list-card">
                        <div>
                          <strong>{deal.title}</strong>
                          <p className="muted">{client?.name || 'Okänd kund'}</p>
                          <div className="tag-row">
                            <span className={`tag ${stageColor(deal.stage)}`}>{deal.stage}</span>
                            <span className="tag tag-slate">{deal.value} SEK</span>
                            <span className="tag tag-slate">{deal.guest_count} gäster</span>
                          </div>
                        </div>
                        <button className="secondary-btn" onClick={() => convertDealToEvent(deal)}>Konvertera till event</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ), 'Deals går att konvertera direkt till event med auto-playbook.')}
          </div>
        )}

        {tab === 'events' && (
          <div className="stack-lg">
            <div className="grid-2">
              {card('Skapa event', (
                <form className="stack" onSubmit={createEvent}>
                  <Input label="Deal"><select value={eventForm.deal_id} onChange={(e) => setEventForm((p) => ({ ...p, deal_id: e.target.value }))}><option value="">Valfri deal</option>{allDeals.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></Input>
                  <Input label="Kund"><select value={eventForm.client_id} onChange={(e) => setEventForm((p) => ({ ...p, client_id: e.target.value }))} required><option value="">Välj kund</option>{allClients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Rum"><select value={eventForm.room_id} onChange={(e) => setEventForm((p) => ({ ...p, room_id: e.target.value }))} required><option value="">Välj rum</option>{allRooms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Titel"><input value={eventForm.title} onChange={(e) => setEventForm((p) => ({ ...p, title: e.target.value }))} required /></Input>
                  <div className="grid-2">
                    <Input label="Start"><input type="datetime-local" value={eventForm.start_at} onChange={(e) => setEventForm((p) => ({ ...p, start_at: e.target.value }))} required /></Input>
                    <Input label="Slut"><input type="datetime-local" value={eventForm.end_at} onChange={(e) => setEventForm((p) => ({ ...p, end_at: e.target.value }))} required /></Input>
                  </div>
                  <div className="grid-3">
                    <Input label="Gäster"><input type="number" value={eventForm.guest_count} onChange={(e) => setEventForm((p) => ({ ...p, guest_count: e.target.value }))} /></Input>
                    <Input label="Skärmar"><input type="number" value={eventForm.screen_count} onChange={(e) => setEventForm((p) => ({ ...p, screen_count: e.target.value }))} /></Input>
                    <Input label="Mikrofoner"><input type="number" value={eventForm.microphone_count} onChange={(e) => setEventForm((p) => ({ ...p, microphone_count: e.target.value }))} /></Input>
                  </div>
                  <div className="grid-2">
                    <Input label="Format"><select value={eventForm.event_format} onChange={(e) => setEventForm((p) => ({ ...p, event_format: e.target.value }))}><option>presentation</option><option>middag</option><option>mingel</option><option>workshop</option></select></Input>
                    <Input label="Catering"><select value={eventForm.catering} onChange={(e) => setEventForm((p) => ({ ...p, catering: e.target.value }))}><option>buffet</option><option>serverad</option><option>kaffe</option><option>ingen</option></select></Input>
                  </div>
                  <label className="checkbox-row"><input type="checkbox" checked={eventForm.needs_apple_tv} onChange={(e) => setEventForm((p) => ({ ...p, needs_apple_tv: e.target.checked }))} /> Apple TV behövs</label>
                  <button className="primary-btn" type="submit"><Plus size={16} /> Skapa event med playbook</button>
                </form>
              ), 'Playbook genereras automatiskt utifrån teknik, gästantal, format och catering.')}

              {card('Lägg schema / pass', (
                <form className="stack" onSubmit={createAssignment}>
                  <Input label="Event"><select value={assignmentForm.event_id} onChange={(e) => setAssignmentForm((p) => ({ ...p, event_id: e.target.value }))} required><option value="">Välj event</option>{allEvents.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></Input>
                  <Input label="Person"><select value={assignmentForm.profile_id} onChange={(e) => setAssignmentForm((p) => ({ ...p, profile_id: e.target.value }))} required><option value="">Välj person</option>{allUsers.map((item) => <option key={item.id} value={item.id}>{item.full_name}</option>)}</select></Input>
                  <Input label="Roll"><input value={assignmentForm.role} onChange={(e) => setAssignmentForm((p) => ({ ...p, role: e.target.value }))} /></Input>
                  <div className="grid-2">
                    <Input label="Pass start"><input type="datetime-local" value={assignmentForm.shift_start} onChange={(e) => setAssignmentForm((p) => ({ ...p, shift_start: e.target.value }))} required /></Input>
                    <Input label="Pass slut"><input type="datetime-local" value={assignmentForm.shift_end} onChange={(e) => setAssignmentForm((p) => ({ ...p, shift_end: e.target.value }))} required /></Input>
                  </div>
                  <button className="primary-btn" type="submit">Skapa pass</button>
                </form>
              ), 'Koppla människor till event med roll och tider.')}
            </div>

            {card('Events med matchade lathundar', (
              filteredEvents.length ? (
                <div className="list-card-stack">
                  {filteredEvents.map((event) => {
                    const client = allClients.find((item) => item.id === event.client_id);
                    const room = allRooms.find((item) => item.id === event.room_id);
                    const relatedKnowledge = matchedKnowledge(event);
                    const eventAssignments = allAssignments.filter((item) => item.event_id === event.id);
                    return (
                      <div key={event.id} className="list-card stack-sm">
                        <div className="row-between start">
                          <div>
                            <strong>{event.title}</strong>
                            <p className="muted">{client?.name || 'Okänd kund'} · {room?.name || 'Okänt rum'} · {new Date(event.start_at).toLocaleString('sv-SE')}</p>
                          </div>
                          <div className="actions-inline">
                            <button className="secondary-btn" onClick={() => downloadIcs(event)}><Save size={16} /> .ics</button>
                            <button className="secondary-btn" onClick={() => openGoogleCalendar(event)}><CalendarRange size={16} /> Google</button>
                          </div>
                        </div>
                        <div className="tag-row">
                          <span className="tag tag-slate">{event.event_format}</span>
                          <span className="tag tag-slate">{event.guest_count} gäster</span>
                          <span className="tag tag-slate">{event.screen_count} skärmar</span>
                          <span className="tag tag-slate">{event.microphone_count} mikrofoner</span>
                          {event.needs_apple_tv ? <span className="tag tag-blue">Apple TV</span> : null}
                        </div>
                        <div className="grid-2">
                          <div>
                            <h4>Playbook</h4>
                            <ul className="bullet-list">
                              {(event.playbook || []).map((step, index) => <li key={index}>{step}</li>)}
                            </ul>
                          </div>
                          <div>
                            <h4>Matchade lathundar</h4>
                            {relatedKnowledge.length ? (
                              <ul className="bullet-list">
                                {relatedKnowledge.map((article) => <li key={article.id}><strong>{article.title}</strong> – {article.category}</li>)}
                              </ul>
                            ) : <SectionEmpty text="Inga lathundar matchade ännu." />}
                            <h4>Bemanning</h4>
                            {eventAssignments.length ? (
                              <ul className="bullet-list">
                                {eventAssignments.map((assignment) => {
                                  const person = allUsers.find((item) => item.id === assignment.profile_id);
                                  return <li key={assignment.id}>{person?.full_name || 'Okänd'} – {assignment.role}</li>;
                                })}
                              </ul>
                            ) : <SectionEmpty text="Ingen bemanning lagd än." />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <SectionEmpty text="Inga event hittades." />
            ), 'Event kopplar ihop kund, playbook, lathundar, kalender och personal.')}
          </div>
        )}

        {tab === 'calendar' && (
          <div className="stack-lg">
            {card('Kalender & bemanning', (
              allEvents.length ? (
                <div className="list-card-stack">
                  {allEvents.map((event) => {
                    const eventAssignments = allAssignments.filter((item) => item.event_id === event.id);
                    return (
                      <div className="list-card" key={event.id}>
                        <div>
                          <strong>{event.title}</strong>
                          <p className="muted">{new Date(event.start_at).toLocaleString('sv-SE')} → {new Date(event.end_at).toLocaleString('sv-SE')}</p>
                          <p>{eventAssignments.length} pass kopplade till eventet</p>
                        </div>
                        <div className="tag-row">
                          {eventAssignments.map((assignment) => {
                            const person = allUsers.find((item) => item.id === assignment.profile_id);
                            return <span className="tag tag-slate" key={assignment.id}>{person?.full_name || 'Okänd'} – {assignment.role}</span>;
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <SectionEmpty text="Inga event i kalendern ännu." />
            ), 'Eget system som source of truth, med .ics och Google-länk utåt.')}
          </div>
        )}

        {tab === 'ops' && (
          <div className="stack-lg">
            <div className="grid-2">
              {card('Skapa driftpunkt', (
                <form className="stack" onSubmit={createTask}>
                  <Input label="Event"><select value={taskForm.event_id} onChange={(e) => setTaskForm((p) => ({ ...p, event_id: e.target.value }))}><option value="">Valfritt event</option>{allEvents.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></Input>
                  <Input label="Titel"><input value={taskForm.title} onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))} required /></Input>
                  <Input label="Beskrivning"><textarea value={taskForm.description} onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))} /></Input>
                  <div className="grid-3">
                    <Input label="Område"><input value={taskForm.area} onChange={(e) => setTaskForm((p) => ({ ...p, area: e.target.value }))} /></Input>
                    <Input label="Prioritet"><select value={taskForm.priority} onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value }))}><option>Låg</option><option>Medel</option><option>Hög</option><option>Kritisk</option></select></Input>
                    <Input label="Status"><select value={taskForm.status} onChange={(e) => setTaskForm((p) => ({ ...p, status: e.target.value }))}><option>Öppen</option><option>Pågår</option><option>Klar</option><option>Blockerad</option></select></Input>
                  </div>
                  <Input label="Ansvarig"><select value={taskForm.assigned_to} onChange={(e) => setTaskForm((p) => ({ ...p, assigned_to: e.target.value }))}><option value="">Valfri person</option>{allUsers.map((item) => <option key={item.id} value={item.id}>{item.full_name}</option>)}</select></Input>
                  <Input label="Deadline"><input type="datetime-local" value={taskForm.due_at} onChange={(e) => setTaskForm((p) => ({ ...p, due_at: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Skapa driftpunkt</button>
                </form>
              ), 'Driftpunkter kan kopplas till event och ansvarig.')}

              {card('Publika QR-rapporter', (
                allReports.length ? (
                  <div className="list-card-stack">
                    {allReports.map((report) => {
                      const room = allRooms.find((item) => item.id === report.room_id);
                      return (
                        <div className="list-card" key={report.id}>
                          <div>
                            <strong>{report.title}</strong>
                            <p className="muted">{room?.name || report.room_slug || 'Okänt rum'}</p>
                            <p>{report.description}</p>
                          </div>
                          <div className="actions-inline">
                            <span className="tag tag-red">{report.status}</span>
                            <button className="secondary-btn" onClick={() => promoteReport(report)}><CircleAlert size={16} /> Gör arbetsorder</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : <SectionEmpty text="Inga publika rapporter ännu." />
              ), 'Rum får publik rapportsida via /report/[slug].')}
            </div>

            {card('Driftöversikt', (
              allTasks.length ? (
                <div className="list-card-stack">
                  {allTasks.map((task) => {
                    const event = allEvents.find((item) => item.id === task.event_id);
                    const person = allUsers.find((item) => item.id === task.assigned_to);
                    return (
                      <div key={task.id} className="list-card">
                        <div>
                          <strong>{task.title}</strong>
                          <p className="muted">{task.area} · {event?.title || 'Frikopplad driftpunkt'}</p>
                          <p>{task.description}</p>
                        </div>
                        <div className="tag-row">
                          <span className="tag tag-slate">{task.priority}</span>
                          <span className="tag tag-slate">{task.status}</span>
                          {person ? <span className="tag tag-blue">{person.full_name}</span> : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : <SectionEmpty text="Inga driftpunkter ännu." />
            ), 'MaintainX-delen: öppning, stängning, eventsetup, teknik och återställning.')}
          </div>
        )}

        {tab === 'workorders' && (
          <div className="stack-lg">
            <div className="grid-2">
              {card('Skapa arbetsorder', (
                <form className="stack" onSubmit={createWorkOrder}>
                  <Input label="Event"><select value={workOrderForm.event_id} onChange={(e) => setWorkOrderForm((p) => ({ ...p, event_id: e.target.value }))}><option value="">Valfritt event</option>{allEvents.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></Input>
                  <Input label="Rum"><select value={workOrderForm.room_id} onChange={(e) => setWorkOrderForm((p) => ({ ...p, room_id: e.target.value }))}><option value="">Valfritt rum</option>{allRooms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Asset"><select value={workOrderForm.asset_id} onChange={(e) => setWorkOrderForm((p) => ({ ...p, asset_id: e.target.value }))}><option value="">Valfri asset</option>{allAssets.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Titel"><input value={workOrderForm.title} onChange={(e) => setWorkOrderForm((p) => ({ ...p, title: e.target.value }))} required /></Input>
                  <Input label="Beskrivning"><textarea value={workOrderForm.description} onChange={(e) => setWorkOrderForm((p) => ({ ...p, description: e.target.value }))} /></Input>
                  <div className="grid-3">
                    <Input label="Område"><input value={workOrderForm.area} onChange={(e) => setWorkOrderForm((p) => ({ ...p, area: e.target.value }))} /></Input>
                    <Input label="Prioritet"><select value={workOrderForm.priority} onChange={(e) => setWorkOrderForm((p) => ({ ...p, priority: e.target.value }))}><option>Låg</option><option>Medel</option><option>Hög</option><option>Kritisk</option></select></Input>
                    <Input label="Status"><select value={workOrderForm.status} onChange={(e) => setWorkOrderForm((p) => ({ ...p, status: e.target.value }))}><option>Öppen</option><option>Pågår</option><option>Väntar delar</option><option>Klar</option></select></Input>
                  </div>
                  <Input label="Ansvarig"><select value={workOrderForm.assigned_to} onChange={(e) => setWorkOrderForm((p) => ({ ...p, assigned_to: e.target.value }))}><option value="">Valfri person</option>{allUsers.map((item) => <option key={item.id} value={item.id}>{item.full_name}</option>)}</select></Input>
                  <Input label="Deadline"><input type="datetime-local" value={workOrderForm.due_at} onChange={(e) => setWorkOrderForm((p) => ({ ...p, due_at: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Skapa arbetsorder</button>
                </form>
              ))}

              {card('Arbetsorderboard', (
                <div className="kanban-grid">
                  {['Öppen', 'Pågår', 'Väntar delar', 'Klar'].map((status) => (
                    <div key={status} className="kanban-col">
                      <h4>{status}</h4>
                      <div className="stack-sm">
                        {allWorkOrders.filter((item) => item.status === status).map((order) => {
                          const person = allUsers.find((user) => user.id === order.assigned_to);
                          return (
                            <div className="kanban-card" key={order.id}>
                              <strong>{order.title}</strong>
                              <p className="muted">{order.area}</p>
                              <p>{order.description}</p>
                              <div className="tag-row">
                                <span className="tag tag-slate">{order.priority}</span>
                                {person ? <span className="tag tag-blue">{person.full_name}</span> : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ), 'Fel, avvikelser och underhåll i eget flöde.')}
            </div>
          </div>
        )}

        {tab === 'rooms' && (
          <div className="stack-lg">
            <div className="grid-2">
              {card('Skapa rum', (
                <form className="stack" onSubmit={createRoom}>
                  <Input label="Namn"><input value={roomForm.name} onChange={(e) => setRoomForm((p) => ({ ...p, name: e.target.value }))} required /></Input>
                  <Input label="Kapacitet"><input type="number" value={roomForm.capacity} onChange={(e) => setRoomForm((p) => ({ ...p, capacity: e.target.value }))} /></Input>
                  <Input label="Plats"><input value={roomForm.location} onChange={(e) => setRoomForm((p) => ({ ...p, location: e.target.value }))} /></Input>
                  <Input label="QR-slug"><input value={roomForm.qr_slug} onChange={(e) => setRoomForm((p) => ({ ...p, qr_slug: e.target.value }))} required /></Input>
                  <Input label="Anteckningar"><textarea value={roomForm.notes} onChange={(e) => setRoomForm((p) => ({ ...p, notes: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Skapa rum</button>
                </form>
              ))}

              {card('Skapa asset', (
                <form className="stack" onSubmit={createAsset}>
                  <Input label="Namn"><input value={assetForm.name} onChange={(e) => setAssetForm((p) => ({ ...p, name: e.target.value }))} required /></Input>
                  <Input label="Typ"><input value={assetForm.asset_type} onChange={(e) => setAssetForm((p) => ({ ...p, asset_type: e.target.value }))} /></Input>
                  <Input label="Rum"><select value={assetForm.room_id} onChange={(e) => setAssetForm((p) => ({ ...p, room_id: e.target.value }))}><option value="">Valfritt rum</option>{allRooms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Input>
                  <Input label="Status"><select value={assetForm.status} onChange={(e) => setAssetForm((p) => ({ ...p, status: e.target.value }))}><option>Aktiv</option><option>Trasig</option><option>Service</option></select></Input>
                  <Input label="Anteckningar"><textarea value={assetForm.notes} onChange={(e) => setAssetForm((p) => ({ ...p, notes: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Skapa asset</button>
                </form>
              ))}
            </div>

            {card('Rum med publik rapportlänk', (
              <div className="grid-3">
                {allRooms.map((room) => (
                  <div key={room.id} className="list-card stack-sm">
                    <div>
                      <strong>{room.name}</strong>
                      <p className="muted">{room.location}</p>
                    </div>
                    <div className="tag-row">
                      <span className="tag tag-slate">{room.capacity} pers</span>
                      <span className="tag tag-blue">/{'report'}/{room.qr_slug}</span>
                    </div>
                    <p>{room.notes}</p>
                    <a className="secondary-btn" href={`/report/${room.qr_slug}`} target="_blank" rel="noreferrer"><QrCode size={16} /> Öppna publik rapportsida</a>
                  </div>
                ))}
              </div>
            ), 'Den publika URL:en kan läggas bakom QR-kod i rummet.')}

            {card('Assets', (
              allAssets.length ? (
                <div className="list-card-stack">
                  {allAssets.map((asset) => {
                    const room = allRooms.find((item) => item.id === asset.room_id);
                    return (
                      <div key={asset.id} className="list-card">
                        <div>
                          <strong>{asset.name}</strong>
                          <p className="muted">{asset.asset_type} · {room?.name || 'Ej placerad'}</p>
                          <p>{asset.notes}</p>
                        </div>
                        <span className="tag tag-slate">{asset.status}</span>
                      </div>
                    );
                  })}
                </div>
              ) : <SectionEmpty text="Inga assets ännu." />
            ))}
          </div>
        )}

        {tab === 'knowledge' && (
          <div className="stack-lg">
            <div className="grid-2">
              {card('Skapa lathund / rutin', (
                <form className="stack" onSubmit={createKnowledge}>
                  <Input label="Titel"><input value={knowledgeForm.title} onChange={(e) => setKnowledgeForm((p) => ({ ...p, title: e.target.value }))} required /></Input>
                  <Input label="Kategori"><select value={knowledgeForm.category} onChange={(e) => setKnowledgeForm((p) => ({ ...p, category: e.target.value }))}><option>Teknik</option><option>Servering</option><option>Möblering</option><option>Drift</option><option>Felsökning</option></select></Input>
                  <Input label="Innehåll"><textarea value={knowledgeForm.body} onChange={(e) => setKnowledgeForm((p) => ({ ...p, body: e.target.value }))} required /></Input>
                  <Input label="Tags (komma-separerade)"><input value={knowledgeForm.tags} onChange={(e) => setKnowledgeForm((p) => ({ ...p, tags: e.target.value }))} placeholder="apple-tv, mikrofon, 50-personer" /></Input>
                  <div className="grid-2">
                    <Input label="Eventformat"><input value={knowledgeForm.linked_event_format} onChange={(e) => setKnowledgeForm((p) => ({ ...p, linked_event_format: e.target.value }))} placeholder="presentation" /></Input>
                    <Input label="Assettyp"><input value={knowledgeForm.linked_asset_type} onChange={(e) => setKnowledgeForm((p) => ({ ...p, linked_asset_type: e.target.value }))} placeholder="Apple TV" /></Input>
                  </div>
                  <button className="primary-btn" type="submit">Spara lathund</button>
                </form>
              ))}

              {card('Lägg till dokumentlänk', (
                <form className="stack" onSubmit={createDocLink}>
                  <Input label="Titel"><input value={docForm.title} onChange={(e) => setDocForm((p) => ({ ...p, title: e.target.value }))} required /></Input>
                  <Input label="Kategori"><input value={docForm.category} onChange={(e) => setDocForm((p) => ({ ...p, category: e.target.value }))} /></Input>
                  <Input label="URL"><input value={docForm.url} onChange={(e) => setDocForm((p) => ({ ...p, url: e.target.value }))} required /></Input>
                  <Input label="Beskrivning"><textarea value={docForm.description} onChange={(e) => setDocForm((p) => ({ ...p, description: e.target.value }))} /></Input>
                  <button className="primary-btn" type="submit">Spara länk</button>
                </form>
              ))}
            </div>

            {card('Kunskapsnav', (
              <div className="grid-2">
                <div className="list-card-stack">
                  {allKnowledge.map((item) => (
                    <div key={item.id} className="list-card stack-sm">
                      <div>
                        <strong>{item.title}</strong>
                        <p className="muted">{item.category}</p>
                      </div>
                      <p>{item.body}</p>
                      <div className="tag-row">
                        {(item.tags || []).map((tag) => <span key={tag} className="tag tag-slate">{tag}</span>)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="list-card-stack">
                  {allDocs.map((item) => (
                    <div key={item.id} className="list-card">
                      <div>
                        <strong>{item.title}</strong>
                        <p className="muted">{item.category}</p>
                        <p>{item.description}</p>
                      </div>
                      <a className="secondary-btn" href={item.url} target="_blank" rel="noreferrer">Öppna</a>
                    </div>
                  ))}
                </div>
              </div>
            ), 'Lathundar och dokument kan senare kopplas hårdare till event och arbetsordrar.')}
          </div>
        )}

        {tab === 'notifications' && (
          <div className="stack-lg">
            {card('Notifieringar', (
              allNotifications.length ? (
                <div className="list-card-stack">
                  {allNotifications.map((item) => (
                    <div key={item.id} className={`list-card ${item.read ? '' : 'unread'}`}>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.body}</p>
                        <p className="muted">Typ: {item.kind}</p>
                      </div>
                      <div className="actions-inline">
                        {!item.read ? <button className="secondary-btn" onClick={() => markNotificationRead(item)}>Markera läst</button> : <span className="tag tag-slate">Läst</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : <SectionEmpty text="Inga notifieringar ännu." />
            ), 'Intern feed för CRM, event, drift, arbetsorder och publika rapporter.')}
          </div>
        )}

        {tab === 'settings' && (
          <div className="stack-lg">
            {card('Systemstatus', (
              <div className="stats-grid">
                <Stat label="Miljö" value={demoMode ? 'Demo' : 'Online'} hint={demoMode ? 'Lokal lagring används' : 'Supabase aktivt'} />
                <Stat label="Rum" value={allRooms.length} hint="QR-klara rum" />
                <Stat label="Assets" value={allAssets.length} hint="Teknik och tillgångar" />
                <Stat label="Kunskapsartiklar" value={allKnowledge.length} hint="Lathundar och rutiner" />
              </div>
            ))}

            {card('Backup / export', (
              <div className="stack">
                <button className="secondary-btn" onClick={() => {
                  const payload = {
                    profiles: allUsers,
                    clients: allClients,
                    contacts: contacts.items,
                    deals: allDeals,
                    rooms: allRooms,
                    assets: allAssets,
                    knowledge: allKnowledge,
                    docs: allDocs,
                    events: allEvents,
                    assignments: allAssignments,
                    tasks: allTasks,
                    workOrders: allWorkOrders,
                    publicReports: allReports,
                    notifications: allNotifications,
                  };
                  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'bacchi-syre-platform-export.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}><Save size={16} /> Exportera JSON-backup</button>
                <p className="muted small">Version 3 online-koden är redo för Supabase + Vercel. För riktig produktion fyller du i miljövariabler och kör SQL-schemat.</p>
              </div>
            ), 'Backup nu, riktig databas och auth i produktion.')}
          </div>
        )}
      </main>
    </div>
  );

  return <AuthGate session={session} loading={loading} demoMode={demoMode}>{shell}</AuthGate>;
}
