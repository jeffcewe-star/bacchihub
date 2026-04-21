# Bacchi Syre Platform V3 Online

Detta är en deploy-redo webbplattform för Bacchi Syre byggd med **Next.js + Supabase + Vercel**.

## Vad som finns i projektet

- CRM: kunder, kontakter, deals
- EventOS: event, playbooks, teknikkrav, catering, gästantal
- Bemanning & kalender: personal, pass, eventkopplingar
- Drift: uppgifter och återkommande flöden
- Arbetsordrar: fel, avvikelser och uppföljning
- Rum & assets: kapacitet, teknik, QR-rapportering
- Kunskapsnav: rutiner, lathundar, felsökning
- Notifieringar
- Realtime via Supabase Postgres Changes
- Demo mode om Supabase inte är konfigurerat

## Snabbstart lokalt

```bash
npm install
cp .env.example .env.local
npm run dev
```

Om `NEXT_PUBLIC_SUPABASE_URL` och `NEXT_PUBLIC_SUPABASE_ANON_KEY` saknas kör appen i **demo mode** med lokal lagring i webbläsaren.

## Supabase setup

1. Skapa ett nytt Supabase-projekt.
2. Öppna SQL Editor och kör `supabase/schema.sql`.
3. Lägg in värdena i `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Under Authentication > URL Configuration:
   - Site URL: din domän
   - Redirect URLs: `https://din-domän.se/auth/callback`
5. Under Authentication > Providers kan du aktivera Google senare om du vill.

## Deploy till Vercel

1. Skapa ett nytt projekt i Vercel.
2. Importera denna kodbas.
3. Lägg in samma environment variables i Vercel.
4. Deploya.

Vercel har noll-konfig support för Next.js och Supabase har officiell Next.js quickstart, så den här strukturen följer den rekommenderade vägen för en webbaserad onlineversion. citeturn404007search0turn404007search1turn404007search21

## Vad som redan är på plats

- Auth gate med magic link och Google-knapp
- Realtime-subscriptions per tabell när Supabase finns konfigurerat
- Publik QR-/rapport-sida för rum på `/report/[slug]`
- `.ics` export för event
- Google Calendar “open URL” för snabb extern kalenderimport

## Vad du fortfarande behöver göra

För att köra den skarpt online behövs att du äger och fyller i:

- Supabase-projektet
- miljövariablerna
- Vercel-projektet
- ev. Google OAuth-uppgifter om du vill aktivera Google-login via Supabase

Google Calendar API skapas genom att skicka `events.insert` med start- och sluttider, och Google Drive kräver att Drive API aktiveras i Google Cloud. De officiella quickstarterna är med som referens för nästa steg om du vill lägga till riktig tvåvägssynk mot Google senare. citeturn404007search2turn404007search3turn404007search14turn404007search15
