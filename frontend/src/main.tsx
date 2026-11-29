import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './index.css';
import App from './App.tsx';

import { store } from './app/store';

import {
    restaurarSessaoThunk,
} from './features/auth/authThunks';

// Verifica se existe uma sessão armazenada.
void store.dispatch(restaurarSessaoThunk());

createRoot(
    document.getElementById('root')!,
).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
