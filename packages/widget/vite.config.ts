import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
	plugins: [react(), tailwindcss()],
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
		},
	},
	// Library mode leaves process.env.NODE_ENV in the React bundle, which breaks in browsers.
	define: {
		'process.env.NODE_ENV': JSON.stringify(mode),
	},
	build: {
		copyPublicDir: false,
		lib: {
			entry: path.resolve(__dirname, 'src/element.tsx'),
			name: 'AiChatWidget',
			formats: ['iife', 'es'],
			fileName: (format) => (format === 'es' ? 'widget.mjs' : 'widget.js'),
		},
	},
}));
