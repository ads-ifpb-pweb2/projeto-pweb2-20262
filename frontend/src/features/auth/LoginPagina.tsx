import { useState } from 'react';
import type { FormEvent } from 'react';

import {
    Link,
    Navigate,
    useNavigate,
} from 'react-router-dom';

import {
    Botao,
    CampoTexto,
} from '../../components/ui';

import {
    useAppDispatch,
    useAppSelector,
} from '../../app/hooks';

import { loginThunk } from './authThunks';
import { limparErroAuth } from './authSlice';

import estilos from './auth.module.css';

export function LoginPagina() {
    const dispatch = useAppDispatch();
    const navegar = useNavigate();

    const { status, erro } = useAppSelector(
        (estado) => estado.auth,
    );

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const [errosLocais, setErrosLocais] =
        useState<Record<string, string>>({});

    const carregando = status === 'carregando';

    function validar(): boolean {
        const erros: Record<string, string> = {};

        if (!email.trim()) {
            erros.email = 'Informe seu e-mail.';
        } else if (
            !/^[^\s@]+@academico\.ifpb\.edu\.br$/i.test(
                email.trim(),
            )
        ) {
            erros.email =
                'Utilize seu e-mail institucional do IFPB.';
        }

        if (!senha) {
            erros.senha = 'Informe sua senha.';
        }

        setErrosLocais(erros);

        return Object.keys(erros).length === 0;
    }

    async function entrar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        if (carregando) return;

        dispatch(limparErroAuth());

        if (!validar()) return;

        const sucesso = await dispatch(
            loginThunk({
                email: email.trim().toLowerCase(),
                senha,
            }),
        );

        if (sucesso) {
            navegar('/vendas', { replace: true });
        }
    }

    if (status === 'autenticado') {
        return <Navigate to="/vendas" replace />;
    }

    if (status === 'verificando') {
        return (
            <main className={estilos.pagina}>
                <p role="status">Verificando sessão...</p>
            </main>
        );
    }

    return (
        <main className={estilos.pagina}>
            <section className={estilos.cartao}>
                <header className={estilos.cabecalho}>
                    <span className={estilos.marca}>
                        IFPB · Tecnologia
                    </span>

                    <h1>Marketplace IFPB</h1>

                    <p>
                        Entre com sua conta institucional
                        para acessar o marketplace.
                    </p>
                </header>

                <form
                    className={estilos.formulario}
                    onSubmit={entrar}
                    noValidate
                >
                    {erro && (
                        <div
                            className={estilos.erro}
                            role="alert"
                        >
                            {erro.mensagem}
                        </div>
                    )}

                    <CampoTexto
                        rotulo="E-mail institucional"
                        type="email"
                        name="email"
                        placeholder="nome@academico.ifpb.edu.br"
                        autoComplete="email"
                        value={email}
                        onChange={(evento) =>
                            setEmail(evento.target.value)
                        }
                        erro={
                            errosLocais.email ??
                            erro?.campos.email
                        }
                        disabled={carregando}
                        required
                    />

                    <CampoTexto
                        rotulo="Senha"
                        type="password"
                        name="senha"
                        placeholder="Digite sua senha"
                        autoComplete="current-password"
                        value={senha}
                        onChange={(evento) =>
                            setSenha(evento.target.value)
                        }
                        erro={
                            errosLocais.senha ??
                            erro?.campos.senha
                        }
                        disabled={carregando}
                        required
                    />

                    <Botao
                        type="submit"
                        carregando={carregando}
                        className={estilos.botao}
                    >
                        {carregando ? 'Entrando...' : 'Entrar'}
                    </Botao>
                </form>

                <footer className={estilos.rodape}>
                    Ainda não possui uma conta?{' '}
                    <Link
                        to="/cadastro"
                        onClick={() =>
                            dispatch(limparErroAuth())
                        }
                    >
                        Cadastre-se
                    </Link>
                </footer>
            </section>
        </main>
    );
}
