import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

import {
    Link,
    Navigate,
    useNavigate,
} from 'react-router-dom';

import {
    Botao,
    CampoTexto,
    Seletor,
} from '../../components/ui';

import {
    useAppDispatch,
    useAppSelector,
} from '../../app/hooks';

import type { Curso } from '../../tipos/api';

import { buscarCursos } from './authApi';
import { cadastroThunk } from './authThunks';
import { limparErroAuth } from './authSlice';

import estilos from './auth.module.css';

interface CadastroPaginaProps {
    carregarCursos?: (
        signal?: AbortSignal,
    ) => Promise<Curso[]>;
}

export function CadastroPagina({    
    carregarCursos = buscarCursos,
}: CadastroPaginaProps) {
    const dispatch = useAppDispatch();
    const navegar = useNavigate();

    const { status, erro } = useAppSelector(
        (estado) => estado.auth,
    );

    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] =
        useState('');

    const [cursoId, setCursoId] = useState('');
    const [telefone, setTelefone] = useState('');

    const [cursos, setCursos] = useState<Curso[]>([]);

    const [carregandoCursos, setCarregandoCursos] =
        useState(true);

    const [erroCursos, setErroCursos] =
        useState<string | null>(null);

    const [tentativa, setTentativa] = useState(0);

    const [errosLocais, setErrosLocais] =
        useState<Record<string, string>>({});

    const carregando = status === 'carregando';

    // Busca os cursos diretamente da API.
    useEffect(() => {
        const controller = new AbortController();

        carregarCursos(controller.signal)
            .then((dados) => {
                if (!controller.signal.aborted) {
                    setCursos(dados);
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setErroCursos(
                        'Não foi possível carregar os cursos.',
                    );
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setCarregandoCursos(false);
                }
            });

        return () => controller.abort();
    }, [tentativa, carregarCursos]);

    function validar(): boolean {
        const erros: Record<string, string> = {};

        if (!nome.trim()) {
            erros.nome = 'Informe seu nome.';
        }

        if (!email.trim()) {
            erros.email = 'Informe seu e-mail.';
        } else if (
            !/^[^\s@]+@academico\.ifpb\.edu\.br$/i.test(
                email.trim(),
            )
        ) {
            erros.email =
                'Utilize um e-mail @academico.ifpb.edu.br.';
        }

        if (senha.length < 6 || senha.length > 72) {
            erros.senha =
                'A senha deve possuir entre 6 e 72 caracteres.';
        }

        if (senha !== confirmarSenha) {
            erros.confirmarSenha =
                'As senhas não coincidem.';
        }

        if (!cursoId) {
            erros.cursoId = 'Selecione seu curso.';
        }

        setErrosLocais(erros);

        return Object.keys(erros).length === 0;
    }

    async function cadastrar(
        evento: FormEvent<HTMLFormElement>,
    ) {
        evento.preventDefault();

        if (carregando || carregandoCursos) return;

        dispatch(limparErroAuth());

        if (!validar()) return;

        const sucesso = await dispatch(
            cadastroThunk({
                nome: nome.trim(),
                email: email.trim().toLowerCase(),
                senha,
                cursoId: Number(cursoId),
                telefone: telefone.trim() || undefined,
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

                    <h1>Criar conta</h1>

                    <p>
                        Cadastre-se para vender, comprar
                        e doar itens de tecnologia.
                    </p>
                </header>

                <form
                    className={estilos.formulario}
                    onSubmit={cadastrar}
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
                        rotulo="Nome completo"
                        name="nome"
                        autoComplete="name"
                        placeholder="Digite seu nome"
                        value={nome}
                        onChange={(evento) =>
                            setNome(evento.target.value)
                        }
                        erro={
                            errosLocais.nome ??
                            erro?.campos.nome
                        }
                        disabled={carregando}
                        required
                    />

                    <CampoTexto
                        rotulo="E-mail institucional"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="nome@academico.ifpb.edu.br"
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

                    <Seletor
                        rotulo="Curso"
                        name="cursoId"
                        placeholder={
                            carregandoCursos
                                ? 'Carregando cursos...'
                                : 'Selecione seu curso'
                        }
                        opcoes={cursos.map((curso) => ({
                            valor: curso.id,
                            rotulo: curso.nome,
                        }))}
                        value={cursoId}
                        onChange={(evento) =>
                            setCursoId(evento.target.value)
                        }
                        erro={
                            errosLocais.cursoId ??
                            erro?.campos.cursoId
                        }
                        disabled={
                            carregando || carregandoCursos
                        }
                        required
                    />

                    {erroCursos && (
                        <div
                            className={estilos.erro}
                            role="alert"
                        >
                            <p>{erroCursos}</p>

                            <Botao
                                type="button"
                                variante="secundario"
                                onClick={() => {
                                    setCarregandoCursos(true);
                                    setErroCursos(null);
                                    setTentativa(
                                        (valor) => valor + 1,
                                    );
                                }}
                            >
                                Tentar novamente
                            </Botao>
                        </div>
                    )}

                    <CampoTexto
                        rotulo="Telefone / WhatsApp (opcional)"
                        type="tel"
                        name="telefone"
                        autoComplete="tel"
                        placeholder="(83) 99999-9999"
                        value={telefone}
                        onChange={(evento) =>
                            setTelefone(evento.target.value)
                        }
                        erro={erro?.campos.telefone}
                        disabled={carregando}
                    />

                    <CampoTexto
                        rotulo="Senha"
                        type="password"
                        name="senha"
                        autoComplete="new-password"
                        placeholder="Crie uma senha"
                        ajuda="Entre 6 e 72 caracteres."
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

                    <CampoTexto
                        rotulo="Confirmar senha"
                        type="password"
                        name="confirmarSenha"
                        autoComplete="new-password"
                        placeholder="Repita sua senha"
                        value={confirmarSenha}
                        onChange={(evento) =>
                            setConfirmarSenha(
                                evento.target.value,
                            )
                        }
                        erro={errosLocais.confirmarSenha}
                        disabled={carregando}
                        required
                    />

                    <Botao
                        type="submit"
                        carregando={carregando}
                        disabled={
                            carregandoCursos ||
                            cursos.length === 0
                        }
                        className={estilos.botao}
                    >
                        {carregando
                            ? 'Cadastrando...'
                            : 'Criar conta'}
                    </Botao>
                </form>

                <footer className={estilos.rodape}>
                    Já possui uma conta?{' '}
                    <Link
                        to="/login"
                        onClick={() =>
                            dispatch(limparErroAuth())
                        }
                    >
                        Faça login
                    </Link>
                </footer>
            </section>
        </main>
    );
}
