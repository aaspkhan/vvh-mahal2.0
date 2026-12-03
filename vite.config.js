import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base lets the build run from any host or sub-folder.
export default defineConfig({ base: './', plugins: [react()] })
