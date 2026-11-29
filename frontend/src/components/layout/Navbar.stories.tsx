import type {
    Meta,
    StoryObj,
} from '@storybook/react-vite';

import { MemoryRouter } from 'react-router-dom';

import { fn } from 'storybook/test';

import { Navbar } from './Navbar';

const meta = {
    title: 'Layout/Navbar',

    component: Navbar,

    tags: ['autodocs'],

    parameters: {
        layout: 'fullscreen',
    },

    decorators: [
        (Story) => (
            <MemoryRouter
                initialEntries={['/vendas']}
            >
                <Story />
            </MemoryRouter>
        ),
    ],

    args: {
        nomeUsuario: 'Estudante de Exemplo',
        onSair: fn(),
    },

} satisfies Meta<typeof Navbar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Padrao: Story = {};

export const NomeCurto: Story = {
    args: {
        nomeUsuario: 'João',
    },
};

export const NomeLongo: Story = {
    args: {
        nomeUsuario:
            'Estudante com um nome completo muito longo',
    },
};
