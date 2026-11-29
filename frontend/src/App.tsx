import { Provider } from 'react-redux';

import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from 'react-router-dom';
import { store } from './app/store';

import {
    LoginPagina,
} from './features/auth/LoginPagina';

import {
    CadastroPagina,
} from './features/auth/CadastroPagina';

import {
    MeuPerfilPagina,
} from './features/perfil/paginas/MeuPerfilPagina';

import {
    EditarPerfilPagina,
} from './features/perfil/paginas/EditarPerfilPagina';

import {
    PerfilPublicoPagina,
} from './features/perfil/paginas/PerfilPublicoPagina';

export default function App() {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <Routes>
                    <Route
                        path="/"
                        element={
                            <Navigate to="/login" replace />
                        }
                    />

                    <Route
                        path="/login"
                        element={<LoginPagina />}
                    />

                    <Route
                        path="/cadastro"
                        element={<CadastroPagina />}
                    />

                    <Route
                        path="/vendas"
                        element={<MeuPerfilPagina />}
                    />

                    <Route
                        path="/perfil"
                        element={<MeuPerfilPagina />}
                    />

                    <Route
                        path="/perfil/editar"
                        element={<EditarPerfilPagina />}
                    />

                    <Route
                        path="/usuarios/:id"
                        element={<PerfilPublicoPagina />}
                    />

                    <Route
                        path="*"
                        element={<p>Página não encontrada.</p>}
                    />
                </Routes>
            </BrowserRouter>
        </Provider>
    );
}
