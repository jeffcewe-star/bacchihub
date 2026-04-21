"use client";

import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { getPlatformClient, isSupabaseConfigured } from '@/lib/supabase-browser';
import { DEMO_ROOMS } from '@/lib/demo-data';
import { createLocalRecord, getLocalCollection } from '@/lib/local-store';

export default function PublicRoomReportPage() {
  const params = useParams();
  const slug = params.slug;
  const [status, setStatus] = useState('idle');
  const [form, setForm] = useState({
    title: '',
    description: '',
    reporter_name: '',
    reporter_email: '',
  });

  const room = useMemo(() => {
    const localRoom = DEMO_ROOMS.find((item) => item.qr_slug === slug) || getLocalCollection('rooms', DEMO_ROOMS).find((item) => item.qr_slug === slug);
    return localRoom || null;
  }, [slug]);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('saving');

    const payload = {
      room_id: room?.id || null,
      room_slug: slug,
      title: form.title,
      description: form.description,
      reporter_name: form.reporter_name,
      reporter_email: form.reporter_email,
      status: 'Ny',
    };

    try {
      if (isSupabaseConfigured()) {
        const supabase = getPlatformClient();
        const { error } = await supabase.from('public_reports').insert(payload);
        if (error) throw error;
      } else {
        createLocalRecord('public_reports', payload);
      }
      setStatus('done');
      setForm({ title: '', description: '', reporter_name: '', reporter_email: '' });
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  }

  return (
    <main className="report-page">
      <div className="report-card">
        <p className="eyebrow">Bacchi Syre – publik rapport</p>
        <h1>{room ? `Rapportera något i ${room.name}` : 'Rapportera ett problem'}</h1>
        <p className="muted">
          Den här sidan kan användas av personal eller gäst för att meddela om något behöver fixas.
        </p>

        <form className="stack" onSubmit={handleSubmit}>
          <input
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Kort rubrik"
            required
          />
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Beskriv problemet eller behovet"
            required
          />
          <input
            value={form.reporter_name}
            onChange={(e) => setForm((prev) => ({ ...prev, reporter_name: e.target.value }))}
            placeholder="Ditt namn"
          />
          <input
            value={form.reporter_email}
            onChange={(e) => setForm((prev) => ({ ...prev, reporter_email: e.target.value }))}
            placeholder="Din e-post om du vill bli kontaktad"
            type="email"
          />
          <button type="submit" className="primary-btn" disabled={status === 'saving'}>
            {status === 'saving' ? 'Skickar…' : 'Skicka rapport'}
          </button>
        </form>

        {status === 'done' && <p className="success-box">Tack. Rapporten är skickad.</p>}
        {status === 'error' && <p className="error-box">Något gick fel. Försök igen.</p>}
      </div>
    </main>
  );
}
