import type {
    Meta,
    StoryObj,
} from '@storybook/react-vite';

import {
    MemoryRouter,
} from 'react-router-dom';

import { NotFound } from './NotFound';

const meta = {
    title: 'Paginas/NotFound',

    component: NotFound,

    tags: ['autodocs'],

    parameters: {
        layout: 'fullscreen',
    },

    decorators: [
        (Story) => (
            <MemoryRouter>
                <Story />
            </MemoryRouter>
        ),
    ],

} satisfies Meta<typeof NotFound>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};
