
import { useState } from 'react';
import type { ReactNode } from 'react';

import { configureStore } from '@reduxjs/toolkit';
import type { Middleware } from '@reduxjs/toolkit';

import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';

import authReducer, {
    autenticacaoFalha,
} from './authSlice';

import {
    anunciosReducer,
} from '../anuncios/anunciosSlice';

import type { EstadoAuth } from './tipos';

interface AuthStoryProviderProps {
    children: ReactNode;
    estado?: Partial<EstadoAuth>;
    rota?: string;
}

// Simula os thunks sem acessar a API real.
const middlewareSimulacao: Middleware =
    (api) => (next) => (acao) => {
        if (typeof acao === 'function') {
            api.dispatch(
                autenticacaoFalha({
                    status: 400,
                    mensagem:
                        'Envio simulado no Storybook.',
                    campos: {},
                }),
            );

            return Promise.resolve(false);
        }

        return next(acao);
    };

export function AuthStoryProvider({
    children,
    estado,
    rota = '/login',
}: AuthStoryProviderProps) {

    const estadoInicial: EstadoAuth = {
        usuario: null,
        token: null,
        status: 'anonimo',
        erro: null,
        ...estado,
    };

    const [store] = useState(() =>
        configureStore({
            reducer: {
                auth: authReducer,
                anuncios: anunciosReducer,
            },

            preloadedState: {
                auth: estadoInicial,
            },

            middleware: (getDefaultMiddleware) =>
                getDefaultMiddleware().prepend(
                    middlewareSimulacao,
                ),
        }),
    );

    return (
        <Provider store={store}>
            <MemoryRouter initialEntries={[rota]}>
                {children}
            </MemoryRouter>
        </Provider>
    );
}
