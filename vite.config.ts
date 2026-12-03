import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const FPL_ORIGIN = 'https://fantasy.premierleague.com'
const USER_AGENT = 'Mozilla/5.0 (compatible; fpl-analytics-dashboard)'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Mirrors the Cloudflare FPL route for local development:
      // /api/fpl/bootstrap-static -> https://fantasy.premierleague.com/api/bootstrap-static/
      '/api/fpl': {
        target: FPL_ORIGIN,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/fpl\/([^/?]+)\/?.*$/, '/api/$1/'),
        headers: { 'User-Agent': USER_AGENT },
      },
      // Mirrors the public player-history route:
      // /api/player-history?id=123 -> /api/element-summary/123/
      '/api/player-history': {
        target: FPL_ORIGIN,
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URL(path, 'http://localhost').searchParams;
          return '/api/element-summary/' + params.get('id') + '/';
        },
        headers: { 'User-Agent': USER_AGENT },
      },
      // Public manager profile proxy: /api/manager-profile?id=123
      '/api/manager-profile': {
        target: FPL_ORIGIN,
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URL(path, 'http://localhost').searchParams;
          return '/api/entry/' + params.get('id') + '/';
        },
        headers: { 'User-Agent': USER_AGENT },
      },
      // Public manager season-history proxy: /api/manager-history?id=123
      '/api/manager-history': {
        target: FPL_ORIGIN,
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URL(path, 'http://localhost').searchParams;
          return '/api/entry/' + params.get('id') + '/history/';
        },
        headers: { 'User-Agent': USER_AGENT },
      },
      // Paginated public classic-league standings proxy.
      '/api/league-standings': {
        target: FPL_ORIGIN,
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URL(path, 'http://localhost').searchParams;
          return '/api/leagues-classic/' + params.get('id') + '/standings/?page_standings=' + (params.get('page') || '1');
        },
        headers: { 'User-Agent': USER_AGENT },
      },
      // Mirrors the validated team-picks route:
      // /api/team-picks?id=1&gw=5 -> https://fantasy.premierleague.com/api/entry/1/event/5/picks/
      '/api/team-picks': {
        target: FPL_ORIGIN,
        changeOrigin: true,
        rewrite: (path) => {
          const params = new URL(path, 'http://localhost').searchParams
          return `/api/entry/${params.get('id')}/event/${params.get('gw')}/picks/`
        },
        headers: { 'User-Agent': USER_AGENT },
      },
    },
  },
})
