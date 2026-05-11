// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import starlight from '@astrojs/starlight';
import starlightThemeFlexoki from 'starlight-theme-flexoki';

// https://astro.build/config
export default defineConfig({
    integrations: [
        react(),
        starlight({
            title: 'Learn FLIPgo',
            favicon: '/favicon-32x32.png',
            plugins: [starlightThemeFlexoki()],
            social: [
                {
                    icon: 'x.com',
                    label: 'X.com',
                    href: 'https://x.com/FLIPgoHL',
                },
                {
                    icon: 'telegram',
                    label: 'Telegam',
                    href: 'https://t.me/fliphl',
                },
            ],
            sidebar: [
                {
                    label: 'Guide',
                    autogenerate: { directory: 'guide' },
                },
                {
                    label: 'API Reference',
                    autogenerate: { directory: 'developer' },
                },
            ],
        }),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
});
