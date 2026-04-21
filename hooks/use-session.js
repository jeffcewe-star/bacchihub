"use client";

import { useEffect, useState } from 'react';
import { getPlatformClient, isSupabaseConfigured } from '@/lib/supabase-browser';

export function useSession() {
  const [loading, setLoading] = useState(isSupabaseConfigured());
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const supabase = getPlatformClient();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session || null);
      setLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
      setLoading(false);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  return { loading, session, demoMode: !isSupabaseConfigured() };
}
