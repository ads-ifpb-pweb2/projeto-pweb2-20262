import {
    Navigate,
    Outlet,
} from 'react-router-dom';

import { useAppSelector } from './hooks';

export function RotaProtegida() {
    const { usuario, token, status } =
        useAppSelector((estado) => estado.auth);

    // Aguarda a restauração da sessão.
    if (status === 'verificando') {
        return (
            <main
                style={{
                    padding: '32px',
                    textAlign: 'center',
                }}
            >
                <p role="status">
                    Verificando sessão...
                </p>
            </main>
        );
    }

    // Impede acesso sem autenticação.
    if (
        !usuario ||
        !token ||
        status !== 'autenticado'
    ) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    // Permite acesso às rotas internas.
    return <Outlet />;
}
