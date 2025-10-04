/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'spin-slow': 'spin 3s linear infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      colors: {
        'cyber-cyan': '#06b6d4',
        'cyber-blue': '#3b82f6',
        'cyber-purple': '#8b5cf6',
        'cyber-pink': '#ec4899',
        'cyber-red': '#ef4444',
        'cyber-orange': '#f97316',
        'cyber-yellow': '#eab308',
        'cyber-green': '#22c55e',
      },
      fontFamily: {
        'cyber': ['Orbitron', 'monospace'],
        'mono': ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'cyber': '0 0 20px rgba(6, 182, 212, 0.5)',
        'cyber-lg': '0 0 40px rgba(6, 182, 212, 0.7)',
        'glow': '0 0 30px rgba(139, 92, 246, 0.6)',
        'glow-lg': '0 0 60px rgba(139, 92, 246, 0.8)',
      }
    },
  },
  plugins: [],
}
