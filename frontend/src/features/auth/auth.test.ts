import {
    describe,
    expect,
    it,
    beforeEach,
    afterEach,
    vi,
} from 'vitest';

import { configureStore } from '@reduxjs/toolkit';

import authReducer, {
    usuarioAtualizado,
} from './authSlice';

import {
    loginThunk,
    cadastroThunk,
    logoutThunk,
    restaurarSessaoThunk,
} from './authThunks';

import {
    anunciosReducer,
} from '../anuncios/anunciosSlice';

import {
    obterToken,
    salvarToken,
    requisitar,
    EVENTO_SESSAO_EXPIRADA,
} from '../../api/client';

import type { Usuario } from '../../tipos/api';

// Usuário fictício utilizado exclusivamente nos testes.
const usuario: Usuario = {
    id: 1,
    nome: 'Estudante Teste',
    email: 'teste@academico.ifpb.edu.br',
    curso: {
        id: 1,
        nome: 'Análise e Desenvolvimento de Sistemas',
    },
    telefone: null,
    fotoUrl: 'http://exemplo.com/foto-temporaria',
    papel: 'estudante',
};

const respostaAuth = {
    token: 'token-teste',
    expiraEm: '2027-01-01T00:00:00Z',
    usuario,
};

const dadosLogin = {
    email: usuario.email,
    senha: 'senha123',
};

function criarStore() {
    return configureStore({
        reducer: {
            auth: authReducer,
            anuncios: anunciosReducer,
        },
    });
}

function respostaJson(
    dados: unknown,
    status = 200,
) {
    return new Response(
        JSON.stringify(dados),
        {
            status,
            headers: {
                'Content-Type': 'application/json',
            },
        },
    );
}

// Simula o armazenamento do navegador.
beforeEach(() => {
    const dados = new Map<string, string>();

    vi.stubGlobal('localStorage', {
        getItem: (chave: string) =>
            dados.get(chave) ?? null,

        setItem: (chave: string, valor: string) =>
            dados.set(chave, valor),

        removeItem: (chave: string) =>
            dados.delete(chave),

        clear: () => dados.clear(),
    });

    vi.stubGlobal('window', new EventTarget());
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('Autenticação — Login', () => {
    it('autentica o usuário e armazena o token', async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            respostaJson(respostaAuth),
        );

        vi.stubGlobal('fetch', fetchMock);

        const store = criarStore();

        const sucesso = await store.dispatch(
            loginThunk(dadosLogin),
        );

        expect(sucesso).toBe(true);

        expect(store.getState().auth.status)
            .toBe('autenticado');

        expect(store.getState().auth.usuario?.id)
            .toBe(usuario.id);

        expect(obterToken())
            .toBe('token-teste');

        expect(store.getState().auth.usuario)
            .not.toHaveProperty('fotoUrl');

        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining('/auth/login'),
            expect.objectContaining({
                method: 'POST',
                body: JSON.stringify(dadosLogin),
            }),
        );
    });

    it('trata credenciais inválidas', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respostaJson(
                    {
                        mensagem: 'Credenciais inválidas.',
                        campos: {},
                    },
                    401,
                ),
            ),
        );

        const store = criarStore();

        const sucesso = await store.dispatch(
            loginThunk(dadosLogin),
        );

        expect(sucesso).toBe(false);

        expect(store.getState().auth.status)
            .toBe('anonimo');

        expect(store.getState().auth.erro?.status)
            .toBe(401);

        expect(store.getState().auth.erro?.mensagem)
            .toBe('Credenciais inválidas.');

        expect(obterToken()).toBeNull();
    });
});

describe('Autenticação — Cadastro', () => {
    it('cadastra e autentica o estudante', async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            respostaJson(respostaAuth, 201),
        );

        vi.stubGlobal('fetch', fetchMock);

        const store = criarStore();

        const dadosCadastro = {
            nome: usuario.nome,
            email: usuario.email,
            senha: 'senha123',
            cursoId: 1,
        };

        const sucesso = await store.dispatch(
            cadastroThunk(dadosCadastro),
        );

        expect(sucesso).toBe(true);

        expect(store.getState().auth.status)
            .toBe('autenticado');

        expect(obterToken())
            .toBe('token-teste');

        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining('/auth/cadastro'),
            expect.objectContaining({
                method: 'POST',
                body: JSON.stringify(dadosCadastro),
            }),
        );
    });

    it('preserva os erros de validação por campo', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respostaJson(
                    {
                        mensagem: 'Dados inválidos.',
                        campos: {
                            email: 'E-mail já cadastrado.',
                        },
                    },
                    409,
                ),
            ),
        );

        const store = criarStore();

        const sucesso = await store.dispatch(
            cadastroThunk({
                nome: usuario.nome,
                email: usuario.email,
                senha: 'senha123',
                cursoId: 1,
            }),
        );

        expect(sucesso).toBe(false);

        expect(store.getState().auth.erro?.status)
            .toBe(409);

        expect(store.getState().auth.erro?.campos.email)
            .toBe('E-mail já cadastrado.');

        expect(obterToken()).toBeNull();
    });
});

describe('Autenticação — Restauração da sessão', () => {
    it('restaura a sessão com token válido', async () => {
        salvarToken('token-teste');

        const fetchMock = vi.fn().mockResolvedValue(
            respostaJson(usuario),
        );

        vi.stubGlobal('fetch', fetchMock);

        const store = criarStore();

        await store.dispatch(
            restaurarSessaoThunk(),
        );

        expect(store.getState().auth.status)
            .toBe('autenticado');

        expect(store.getState().auth.usuario?.nome)
            .toBe(usuario.nome);

        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining('/usuarios/eu'),
            expect.objectContaining({
                headers: expect.any(Headers),
            }),
        );

        const [, opcoes] = fetchMock.mock.calls[0];

        expect(
            new Headers(opcoes.headers)
                .get('Authorization'),
        ).toBe('Bearer token-teste');
    });

    it('encerra a sessão quando não existe token', async () => {
        const fetchMock = vi.fn();

        vi.stubGlobal('fetch', fetchMock);

        const store = criarStore();

        await store.dispatch(
            restaurarSessaoThunk(),
        );

        expect(store.getState().auth.status)
            .toBe('anonimo');

        expect(store.getState().auth.usuario)
            .toBeNull();

        expect(fetchMock)
            .not.toHaveBeenCalled();
    });

    it('remove o token inválido', async () => {
        salvarToken('token-invalido');

        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respostaJson(
                    {
                        mensagem: 'Token inválido.',
                    },
                    401,
                ),
            ),
        );

        const store = criarStore();

        await store.dispatch(
            restaurarSessaoThunk(),
        );

        expect(store.getState().auth.status)
            .toBe('anonimo');

        expect(store.getState().auth.token)
            .toBeNull();

        expect(obterToken())
            .toBeNull();
    });
});

describe('Autenticação — Logout', () => {
    it('limpa o usuário e remove o token', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respostaJson(respostaAuth),
            ),
        );

        const store = criarStore();

        await store.dispatch(
            loginThunk(dadosLogin),
        );

        store.dispatch(logoutThunk());

        expect(store.getState().auth.status)
            .toBe('anonimo');

        expect(store.getState().auth.usuario)
            .toBeNull();

        expect(store.getState().auth.token)
            .toBeNull();

        expect(store.getState().anuncios.atual)
            .toBeNull();

        expect(obterToken())
            .toBeNull();
    });
});

describe('Autenticação — Atualização do usuário', () => {
    it('atualiza os dados sem guardar a URL da foto', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respostaJson(respostaAuth),
            ),
        );

        const store = criarStore();

        await store.dispatch(
            loginThunk(dadosLogin),
        );

        store.dispatch(
            usuarioAtualizado({
                ...usuario,
                nome: 'Nome Atualizado',
                fotoUrl: 'http://exemplo.com/nova-foto',
            }),
        );

        expect(store.getState().auth.usuario?.nome)
            .toBe('Nome Atualizado');

        expect(store.getState().auth.usuario)
            .not.toHaveProperty('fotoUrl');
    });
});

describe('Cliente HTTP — Sessão expirada', () => {
    it('emite o evento de expiração ao receber 401', async () => {
        salvarToken('token-expirado');

        const evento = vi.fn();

        window.addEventListener(
            EVENTO_SESSAO_EXPIRADA,
            evento,
        );

        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue(
                respostaJson(
                    {
                        mensagem: 'Sessão expirada.',
                    },
                    401,
                ),
            ),
        );

        await expect(
            requisitar('/usuarios/eu'),
        ).rejects.toMatchObject({
            status: 401,
        });

        expect(evento)
            .toHaveBeenCalledTimes(1);

        expect(obterToken())
            .toBeNull();
    });

    it('não envia Bearer em endpoints públicos', async () => {
        salvarToken('token-teste');

        const fetchMock = vi.fn().mockResolvedValue(
            respostaJson([]),
        );

        vi.stubGlobal('fetch', fetchMock);

        await requisitar('/cursos', {
            publico: true,
        });

        const [, opcoes] = fetchMock.mock.calls[0];

        expect(
            new Headers(opcoes.headers)
                .has('Authorization'),
        ).toBe(false);

        expect(obterToken())
            .toBe('token-teste');
    });

    it('trata falhas de conexão com o servidor', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockRejectedValue(
                new TypeError('Failed to fetch'),
            ),
        );

        await expect(
            requisitar('/cursos', {
                publico: true,
            }),
        ).rejects.toMatchObject({
            status: 0,
        });
    });
});
