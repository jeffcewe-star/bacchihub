"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getPlatformClient, isSupabaseConfigured } from '@/lib/supabase-browser';
import { createLocalRecord, getLocalCollection, saveLocalCollection } from '@/lib/local-store';

export function useTable(table, seed = [], options = {}) {
  const orderBy = options.orderBy || 'created_at';
  const ascending = options.ascending || false;
  const [items, setItems] = useState(seed);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      if (isSupabaseConfigured()) {
        const supabase = getPlatformClient();
        let query = supabase.from(table).select('*');
        if (orderBy) query = query.order(orderBy, { ascending });
        const { data, error: queryError } = await query;
        if (queryError) throw queryError;
        setItems(data || []);
      } else {
        const local = getLocalCollection(table, seed);
        if (local.length === 0 && seed.length > 0) {
          saveLocalCollection(table, seed);
          setItems(seed);
        } else {
          setItems(local);
        }
      }
    } catch (e) {
      console.error(e);
      setError(e.message || 'Kunde inte läsa data');
    } finally {
      setLoading(false);
    }
  }, [table, seed, orderBy, ascending]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = getPlatformClient();
    const channel = supabase
      .channel(`${table}-changes`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        load();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, load]);

  const insert = useCallback(async (payload) => {
    if (isSupabaseConfigured()) {
      const supabase = getPlatformClient();
      const { error } = await supabase.from(table).insert(payload);
      if (error) throw error;
      await load();
      return;
    }
    createLocalRecord(table, payload);
    await load();
  }, [table, load]);

  const update = useCallback(async (id, payload) => {
    if (isSupabaseConfigured()) {
      const supabase = getPlatformClient();
      const { error } = await supabase.from(table).update(payload).eq('id', id);
      if (error) throw error;
      await load();
      return;
    }
    const current = getLocalCollection(table, seed).map((item) => (item.id === id ? { ...item, ...payload } : item));
    saveLocalCollection(table, current);
    await load();
  }, [table, seed, load]);

  const remove = useCallback(async (id) => {
    if (isSupabaseConfigured()) {
      const supabase = getPlatformClient();
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      await load();
      return;
    }
    const current = getLocalCollection(table, seed).filter((item) => item.id !== id);
    saveLocalCollection(table, current);
    await load();
  }, [table, seed, load]);

  return useMemo(() => ({ items, loading, error, load, insert, update, remove }), [items, loading, error, load, insert, update, remove]);
}
