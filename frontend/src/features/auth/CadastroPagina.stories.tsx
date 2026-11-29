import type {
    Meta,
    StoryObj,
} from '@storybook/react-vite';

import type { Curso } from '../../tipos/api';

import { CadastroPagina } from './CadastroPagina';

import {
    AuthStoryProvider,
} from './AuthStoryProvider';

const cursosExemplo: Curso[] = [
    {
        id: 1,
        nome: 'Análise e Desenvolvimento de Sistemas',
    },
    {
        id: 2,
        nome: 'Ciência da Computação',
    },
    {
        id: 3,
        nome: 'Engenharia de Computação',
    },
];

async function carregarCursosExemplo():
    Promise<Curso[]> {
    return cursosExemplo;
}

async function simularErroCursos():
    Promise<Curso[]> {
    throw new Error(
        'Não foi possível carregar os cursos.',
    );
}

function simularCarregamentoCursos():
    Promise<Curso[]> {
    return new Promise(() => {});
}

const meta = {
    title: 'Autenticacao/Cadastro',

    component: CadastroPagina,

    tags: ['autodocs'],

    parameters: {
        layout: 'fullscreen',
    },

    args: {
        carregarCursos: carregarCursosExemplo,
    },

} satisfies Meta<typeof CadastroPagina>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider rota="/cadastro">
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const Carregando: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider
                rota="/cadastro"
                estado={{
                    status: 'carregando',
                }}
            >
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const EmailJaCadastrado: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider
                rota="/cadastro"
                estado={{
                    status: 'anonimo',
                    erro: {
                        status: 409,
                        mensagem:
                            'Este e-mail já está cadastrado.',
                        campos: {
                            email:
                                'E-mail já utilizado.',
                        },
                    },
                }}
            >
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const CarregandoCursos: Story = {
    args: {
        carregarCursos:
            simularCarregamentoCursos,
    },

    decorators: [
        (Story) => (
            <AuthStoryProvider rota="/cadastro">
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const ErroAoBuscarCursos: Story = {
    args: {
        carregarCursos:
            simularErroCursos,
    },

    decorators: [
        (Story) => (
            <AuthStoryProvider rota="/cadastro">
                <Story />
            </AuthStoryProvider>
        ),
    ],
};
