import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#0c1724', panel: '#111f2e', line: '#263748', mint: '#7be0bd', amber: '#ffca72' }, boxShadow: { glow: '0 16px 55px rgba(0,0,0,.28)' } } }, plugins: [] };
export default config;
