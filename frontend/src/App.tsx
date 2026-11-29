import { Provider } from 'react-redux';

import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from 'react-router-dom';

import { store } from './app/store';

import {
    RotaProtegida,
} from './app/RotaProtegida';

import {
    RotaVendas,
    RotaDoacoes,
} from './app/RotasBusca';

// Autenticação — Ragalzzi
import {
    LoginPagina,
} from './features/auth/LoginPagina';

import {
    CadastroPagina,
} from './features/auth/CadastroPagina';

// Perfil — Anderson
import {
    MeuPerfilPagina,
} from './features/perfil/paginas/MeuPerfilPagina';

import {
    EditarPerfilPagina,
} from './features/perfil/paginas/EditarPerfilPagina';

import {
    PerfilPublicoPagina,
} from './features/perfil/paginas/PerfilPublicoPagina';

// Anúncios — Samuel
import {
    CriarAnuncioPage,
    EditarAnuncioPage,
    DetalheAnuncioPage,
} from './features/anuncios/paginas';

import './features/anuncios/anuncios.css';

export default function App() {
    return (
        <Provider store={store}>
            <BrowserRouter>
                <Routes>

                    {/* Rotas públicas */}
                    <Route
                        path="/login"
                        element={<LoginPagina />}
                    />

                    <Route
                        path="/cadastro"
                        element={<CadastroPagina />}
                    />

                    {/* Rotas protegidas */}
                    <Route element={<RotaProtegida />}>

                        <Route
                            path="/"
                            element={
                                <Navigate
                                    to="/vendas"
                                    replace
                                />
                            }
                        />

                        {/* Busca e listagem */}
                        <Route
                            path="/vendas"
                            element={<RotaVendas />}
                        />

                        <Route
                            path="/doacoes"
                            element={<RotaDoacoes />}
                        />

                        {/* Anúncios */}
                        <Route
                            path="/anuncios/novo"
                            element={<CriarAnuncioPage />}
                        />

                        <Route
                            path="/anuncios/:id"
                            element={<DetalheAnuncioPage />}
                        />

                        <Route
                            path="/anuncios/:id/editar"
                            element={<EditarAnuncioPage />}
                        />

                        {/* Perfil */}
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

                        {/* Página 404 provisória */}
                        <Route
                            path="*"
                            element={
                                <p>Página não encontrada.</p>
                            }
                        />

                    </Route>

                </Routes>
            </BrowserRouter>
        </Provider>
    );
}
