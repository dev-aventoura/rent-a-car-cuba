import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { readFileSync } from 'fs';

const pkg = JSON.parse(
    readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
);

/** @type {import('@sveltejs/kit').Config} */
const config = {
    kit: {
        adapter: adapter({
            maxDuration: 60,
            runtime: 'nodejs22.x'
        }),
        // Usar 'pkg.version' es más seguro que una variable de entorno
        version: {
            name: pkg.version
        }
    },
    preprocess: vitePreprocess()
};

export default config;