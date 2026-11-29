import type {
    Meta,
    StoryObj,
} from '@storybook/react-vite';

import { LoginPagina } from './LoginPagina';

import {
    AuthStoryProvider,
} from './AuthStoryProvider';

const meta = {
    title: 'Autenticacao/Login',

    component: LoginPagina,

    tags: ['autodocs'],

    parameters: {
        layout: 'fullscreen',
    },

} satisfies Meta<typeof LoginPagina>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Padrao: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider>
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const Carregando: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider
                estado={{
                    status: 'carregando',
                }}
            >
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const CredenciaisInvalidas: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider
                estado={{
                    status: 'anonimo',
                    erro: {
                        status: 401,
                        mensagem:
                            'E-mail ou senha inválidos.',
                        campos: {},
                    },
                }}
            >
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const ErroDeValidacao: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider
                estado={{
                    status: 'anonimo',
                    erro: {
                        status: 400,
                        mensagem:
                            'Verifique os campos informados.',
                        campos: {
                            email:
                                'Utilize seu e-mail institucional.',
                        },
                    },
                }}
            >
                <Story />
            </AuthStoryProvider>
        ),
    ],
};

export const VerificandoSessao: Story = {
    decorators: [
        (Story) => (
            <AuthStoryProvider
                estado={{
                    status: 'verificando',
                }}
            >
                <Story />
            </AuthStoryProvider>
        ),
    ],
};
