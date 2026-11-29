import {
    Outlet,
    useNavigate,
} from 'react-router-dom';

import {
    useAppDispatch,
    useAppSelector,
} from '../../app/hooks';

import {
    logoutThunk,
} from '../../features/auth/authThunks';

import { Navbar } from './Navbar';

export function LayoutPrincipal() {
    const dispatch = useAppDispatch();
    const navegar = useNavigate();

    const usuario = useAppSelector(
        (estado) => estado.auth.usuario,
    );

    function sair() {
        dispatch(logoutThunk());

        navegar('/login', {
            replace: true,
        });
    }

    return (
        <>
            <Navbar
                nomeUsuario={
                    usuario?.nome ?? 'Estudante'
                }
                onSair={sair}
            />

            <Outlet />
        </>
    );
}
