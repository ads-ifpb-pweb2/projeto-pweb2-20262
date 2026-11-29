import {
    Link,
    NavLink,
} from 'react-router-dom';

import { Botao } from '../ui';

import estilos from './Navbar.module.css';

export interface NavbarProps {
    nomeUsuario: string;
    onSair: () => void;
}

export function Navbar({
    nomeUsuario,
    onSair,
}: NavbarProps) {
    return (
        <header className={estilos.cabecalho}>
            <div className={estilos.container}>

                <Link
                    to="/vendas"
                    className={estilos.marca}
                >
                    <span className={estilos.logo}>
                        IF
                    </span>

                    <div>
                        <strong>Marketplace IFPB</strong>

                        <span className={estilos.subtitulo}>
                            Tecnologia e eletrônica
                        </span>
                    </div>
                </Link>

                <nav
                    className={estilos.navegacao}
                    aria-label="Navegação principal"
                >
                    <NavLink
                        to="/vendas"
                        className={({ isActive }) =>
                            isActive
                                ? estilos.linkAtivo
                                : estilos.link
                        }
                    >
                        Vendas
                    </NavLink>

                    <NavLink
                        to="/doacoes"
                        className={({ isActive }) =>
                            isActive
                                ? estilos.linkAtivo
                                : estilos.link
                        }
                    >
                        Doações
                    </NavLink>

                    <NavLink
                        to="/perfil"
                        className={({ isActive }) =>
                            isActive
                                ? estilos.linkAtivo
                                : estilos.link
                        }
                    >
                        Meu perfil
                    </NavLink>
                </nav>

                <div className={estilos.acoes}>

                    <NavLink
                        to="/anuncios/novo"
                        className={estilos.novoAnuncio}
                    >
                        + Novo anúncio
                    </NavLink>

                    <span
                        className={estilos.usuario}
                        title={nomeUsuario}
                    >
                        {nomeUsuario}
                    </span>

                    <Botao
                        variante="secundario"
                        className={estilos.sair}
                        onClick={onSair}
                    >
                        Sair
                    </Botao>

                </div>
            </div>
        </header>
    );
}
