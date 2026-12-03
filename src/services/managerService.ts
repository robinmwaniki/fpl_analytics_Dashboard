import type { ManagerPicks, ManagerPicksResult } from '../types/manager';

// Same-origin API proxy: Cloudflare Pages Functions or the standalone Cloudflare Worker
// in production, with the Vite development proxy locally.
const PICKS_ENDPOINT = '/api/team-picks';
const STORAGE_KEY = 'fpl-manager-id';
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_GAMEWEEK = 38;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isManagerPicks(value: unknown): value is ManagerPicks {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const candidate = value as Partial<ManagerPicks>;
  const history = candidate.entry_history;

  if (
    !Array.isArray(candidate.picks)
    || candidate.picks.length !== 15
    || typeof history !== 'object'
    || history === null
    || !isFiniteNumber(history.event)
    || !isFiniteNumber(history.points)
    || !isFiniteNumber(history.overall_rank)
    || !isFiniteNumber(history.bank)
    || !isFiniteNumber(history.value)
  ) {
    return false;
  }

  const elements = new Set<number>();
  const positions = new Set<number>();

  return candidate.picks.every((pick) => {
    if (
      typeof pick !== 'object'
      || pick === null
      || !isFiniteNumber(pick.element)
      || pick.element <= 0
      || !Number.isInteger(pick.position)
      || pick.position < 1
      || pick.position > 15
      || !isFiniteNumber(pick.multiplier)
      || typeof pick.is_captain !== 'boolean'
      || typeof pick.is_vice_captain !== 'boolean'
      || elements.has(pick.element)
      || positions.has(pick.position)
    ) {
      return false;
    }

    elements.add(pick.element);
    positions.add(pick.position);
    return true;
  });
}

/** Loads a manager's squad for a gameweek through the same-origin proxy. */
export async function fetchManagerPicks(managerId: number, gameweek: number): Promise<ManagerPicksResult> {
  if (
    !Number.isSafeInteger(managerId)
    || managerId <= 0
    || managerId > 999_999_999
    || !Number.isInteger(gameweek)
    || gameweek < 1
    || gameweek > MAX_GAMEWEEK
  ) {
    return { status: 'unavailable' };
  }

  try {
    const res = await fetch(`${PICKS_ENDPOINT}?id=${managerId}&gw=${gameweek}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (res.status === 404) return { status: 'not-found' };
    if (!res.ok) return { status: 'unavailable' };

    let json: unknown;
    try {
      json = await res.json();
    } catch {
      return { status: 'unavailable' };
    }

    return isManagerPicks(json) ? { status: 'ok', data: json } : { status: 'unavailable' };
  } catch {
    return { status: 'unavailable' };
  }
}

/** The saved team ID lives only in this browser's localStorage. Storage can be blocked, so it is guarded. */
export function readStoredManagerId(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export function storeManagerId(managerId: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(managerId));
  } catch {
    // Storage unavailable (private mode or blocked): the feature still works, it just won't be remembered.
  }
}
