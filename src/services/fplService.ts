import type { DashboardData, FPLData, Fixture } from '../types/fpl';

// Same-origin API proxy: Cloudflare Pages Functions or the standalone Cloudflare Worker
// in production, with the Vite development proxy locally.
const API_BASE = '/api/fpl';