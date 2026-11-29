import { useAppSelector } from './hooks';

import {
    Vendas,
} from '../features/busca/pages/Vendas';

import {
    Doacoes,
} from '../features/busca/pages/Doacoes';

export function RotaVendas() {
    const token = useAppSelector(
        (estado) => estado.auth.token,
    );

    if (!token) return null;

    return <Vendas token={token} />;
}

export function RotaDoacoes() {
    const token = useAppSelector(
        (estado) => estado.auth.token,
    );

    if (!token) return null;

    return <Doacoes token={token} />;
}
