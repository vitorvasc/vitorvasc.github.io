import {useEffect, useState} from 'react';
import type {WidgetSnapshot} from '../../../workers/dashboard-api/src/contract';

export type WidgetState<T> =
  | {status: 'loading'}
  | {status: 'ready'; snapshot: WidgetSnapshot<T>; source: 'live' | 'fallback'}
  | {status: 'unavailable'};

async function fetchSnapshot<T>(url: string): Promise<WidgetSnapshot<T> | null> {
  try {
    const response = await fetch(url, {headers: {accept: 'application/json'}});
    if (!response.ok) return null;
    const body = (await response.json()) as WidgetSnapshot<T>;
    return body && typeof body.generatedAt === 'string' && 'data' in body ? body : null;
  } catch {
    return null;
  }
}

/**
 * Loads a widget snapshot from the live API, then from the copy saved at build
 * time under /data/<name>.fallback.json. Neither existing is a normal state
 * until the widget's collector ships.
 */
export function useWidget<T>(name: string): WidgetState<T> {
  const [state, setState] = useState<WidgetState<T>>({status: 'loading'});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const live = await fetchSnapshot<T>(`/api/v1/${name}.json`);
      if (cancelled) return;
      if (live) return setState({status: 'ready', snapshot: live, source: 'live'});
      const fallback = await fetchSnapshot<T>(`/data/${name}.fallback.json`);
      if (cancelled) return;
      setState(fallback ? {status: 'ready', snapshot: fallback, source: 'fallback'} : {status: 'unavailable'});
    })();
    return () => {
      cancelled = true;
    };
  }, [name]);

  return state;
}

/** Collectors run every hour, so a day without a new snapshot means they fail. */
export function isStale(iso: string, now = Date.now()): boolean {
  return now - Date.parse(iso) > 24 * 60 * 60_000;
}

export function formatAge(iso: string, now = Date.now()): string {
  const minutes = Math.round((now - Date.parse(iso)) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
