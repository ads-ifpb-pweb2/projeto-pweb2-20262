import { configureStore } from '@reduxjs/toolkit';

import type {
    ThunkAction,
    UnknownAction,
} from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';

import {
    anunciosReducer,
} from '../features/anuncios/anunciosSlice';

import {
    logoutThunk,
} from '../features/auth/authThunks';

import {
    EVENTO_SESSAO_EXPIRADA,
} from '../api/client';

// Store global da aplicação.
export const store = configureStore({
    reducer: {
        auth: authReducer,
        anuncios: anunciosReducer,
    },
});

// Tipos utilizados pelos componentes e thunks.
export type RootState =
    ReturnType<typeof store.getState>;

export type AppDispatch =
    typeof store.dispatch;

export type AppThunk<Retorno = void> =
    ThunkAction<
        Retorno,
        RootState,
        unknown,
        UnknownAction
    >;

// Encerra a sessão quando a API retorna 401
// para o token da sessão atual.
window.addEventListener(
    EVENTO_SESSAO_EXPIRADA,
    () => {
        store.dispatch(logoutThunk());
    },
);
