import {
    Navigate,
} from 'react-router-dom';

import {
    useAppSelector,
} from './hooks';

import {
    LayoutPrincipal,
} from '../components/layout/LayoutPrincipal';

export function RotaProtegida() {
    const { usuario, token, status } =
        useAppSelector((estado) => estado.auth);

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

    return <LayoutPrincipal />;
}
