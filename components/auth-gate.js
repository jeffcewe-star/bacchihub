"use client";

import { useState } from 'react';
import { getPlatformClient, isSupabaseConfigured } from '@/lib/supabase-browser';

export default function AuthGate({ children, session, loading, demoMode }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleMagicLink(e) {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const supabase = getPlatformClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
      setMessage('Magic link skickad. Kolla din e-post.');
    } catch (e) {
      setError(e.message || 'Kunde inte skicka magic link');
    }
  }

  async function handleGoogle() {
    setError('');
    try {
      const supabase = getPlatformClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    } catch (e) {
      setError(e.message || 'Google login misslyckades');
    }
  }

  if (loading) {
    return <div className="fullscreen center">Laddar…</div>;
  }

  if (demoMode) {
    return (
      <div>
        <div className="demo-banner">Demo mode aktivt – lokal lagring används eftersom Supabase inte är konfigurerat.</div>
        {children}
      </div>
    );
  }

  if (session) {
    return children;
  }

  return (
    <main className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Bacchi Syre Platform V3</p>
        <h1>Logga in</h1>
        <p className="muted">Magic link fungerar direkt. Google fungerar när Google-provider är aktiverad i Supabase Auth.</p>

        <form className="stack" onSubmit={handleMagicLink}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="din@epost.se" required />
          <button className="primary-btn" type="submit">Skicka magic link</button>
        </form>

        <button className="secondary-btn" onClick={handleGoogle}>Logga in med Google</button>

        {message ? <p className="success-box">{message}</p> : null}
        {error ? <p className="error-box">{error}</p> : null}
      </div>
    </main>
  );
}
