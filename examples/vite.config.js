import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;

export default defineConfig({
    root,
    build: {
        outDir: resolve(root, 'dist'),
        emptyOutDir: true,
        rollupOptions: {
            input: {
                dom: resolve(root, 'dom.html'),
                squares: resolve(root, 'squares.html'),
            },
        },
    },
});
