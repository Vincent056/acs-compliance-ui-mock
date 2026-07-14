import * as fs from 'fs';
import * as path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

// Same top-level src aliasing as the upstream stackrox vite.config.js,
// without the https/proxy dev server (no backend needed for the mocks)
function getSrcAliases() {
    const aliases = {};
    fs.readdirSync(path.resolve(__dirname, 'src'), { withFileTypes: true }).forEach(({ name }) => {
        if (name.startsWith('.')) {
            return;
        }
        const alias = name.includes('.') ? name.split('.').slice(0, -1).join('.') : name;
        aliases[alias] = `/src/${name}`;
    });
    return aliases;
}

export default defineConfig({
    base: './',
    build: {
        rollupOptions: {
            input: {
                index: path.resolve(__dirname, 'index.html'),
                mock: path.resolve(__dirname, 'mock.html'),
                mockBefore: path.resolve(__dirname, 'mock-before.html'),
            },
        },
    },
    define: {
        'process.env.NODE_ENV': JSON.stringify('production'),
        'process.env.ROX_PRODUCT_BRANDING': JSON.stringify('RHACS_BRANDING'),
        global: 'window',
    },
    plugins: [react(), svgr()],
    resolve: {
        alias: getSrcAliases(),
    },
    server: {
        port: 3005,
        strictPort: true,
    },
});
