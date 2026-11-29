/// <reference types="vitest/config" />

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    storybookTest,
} from '@storybook/addon-vitest/vitest-plugin';

import {
    playwright,
} from '@vitest/browser-playwright';

const dirname = path.dirname(
    fileURLToPath(import.meta.url),
);

export default defineConfig({
    plugins: [react()],

    test: {
        projects: [
            // Testes unitários do projeto.
            {
                extends: true,

                test: {
                    name: 'unit',
                    environment: 'node',
                    include: [
                        'src/**/*.test.ts',
                        'src/**/*.test.tsx',
                    ],
                },
            },

            // Testes dos componentes do Storybook.
            {
                extends: true,

                plugins: [
                    storybookTest({
                        configDir: path.join(
                            dirname,
                            '.storybook',
                        ),
                    }),
                ],

                test: {
                    name: 'storybook',

                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright({}),

                        instances: [
                            {
                                browser: 'chromium',
                            },
                        ],
                    },
                },
            },
        ],
    },
});
