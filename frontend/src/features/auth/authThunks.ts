import type { AppThunk } from '../../app/store';

import {
    obterToken,
    salvarToken,
    removerToken,
    comoErroApi,
} from '../../api/client';

import {
    realizarLogin,
    realizarCadastro,
    buscarUsuarioLogado,
} from './authApi';

import {
    iniciarAutenticacao,
    iniciarVerificacao,
    autenticacaoSucesso,
    autenticacaoFalha,
    sessaoEncerrada,
} from './authSlice';

import { limparAnuncio } from '../anuncios/anunciosSlice';

import type {
    DadosLogin,
    DadosCadastro,
    ErroAuth,
} from './tipos';

// Converte o erro em um objeto simples para o Redux.
function normalizarErro(erro: unknown): ErroAuth {
    const erroApi = comoErroApi(erro);

    return {
        status: erroApi.status,
        mensagem: erroApi.message,
        campos: erroApi.campos,
    };
}

// Thunk de login.
export const loginThunk =
    (dados: DadosLogin): AppThunk<Promise<boolean>> =>
    async (dispatch, getState) => {
        if (getState().auth.status === 'carregando') {
            return false;
        }

        dispatch(iniciarAutenticacao());

        try {
            const resposta = await realizarLogin(dados);

            if (getState().auth.status !== 'carregando') {
                return false;
            }

            salvarToken(resposta.token);

            dispatch(
                autenticacaoSucesso({
                    usuario: resposta.usuario,
                    token: resposta.token,
                }),
            );

            return true;
        } catch (erro) {
            if (getState().auth.status === 'carregando') {
                removerToken();

                dispatch(
                    autenticacaoFalha(normalizarErro(erro)),
                );
            }

            return false;
        }
    };

// Thunk de cadastro.
export const cadastroThunk =
    (dados: DadosCadastro): AppThunk<Promise<boolean>> =>
    async (dispatch, getState) => {
        if (getState().auth.status === 'carregando') {
            return false;
        }

        dispatch(iniciarAutenticacao());

        try {
            const resposta = await realizarCadastro(dados);

            if (getState().auth.status !== 'carregando') {
                return false;
            }

            salvarToken(resposta.token);

            dispatch(
                autenticacaoSucesso({
                    usuario: resposta.usuario,
                    token: resposta.token,
                }),
            );

            return true;
        } catch (erro) {
            if (getState().auth.status === 'carregando') {
                removerToken();

                dispatch(
                    autenticacaoFalha(normalizarErro(erro)),
                );
            }

            return false;
        }
    };

// Restaura a sessão ao atualizar a página.
export const restaurarSessaoThunk =
    (): AppThunk<Promise<void>> =>
    async (dispatch, getState) => {
        if (getState().auth.status === 'carregando') {
            return;
        }

        const token = obterToken();

        if (!token) {
            dispatch(sessaoEncerrada());
            return;
        }

        dispatch(iniciarVerificacao());

        try {
            const usuario =
                await buscarUsuarioLogado(token);

            if (
                obterToken() !== token ||
                getState().auth.status !== 'verificando'
            ) {
                return;
            }

            dispatch(
                autenticacaoSucesso({
                    usuario,
                    token,
                }),
            );
        } catch (erro) {
            if (getState().auth.status !== 'verificando') {
                return;
            }

            const erroNormalizado = normalizarErro(erro);

            if (erroNormalizado.status === 401) {
                removerToken();
            }

            dispatch(
                autenticacaoFalha(erroNormalizado),
            );
        }
    };

// Encerra a sessão do estudante.
export const logoutThunk =
    (): AppThunk =>
    (dispatch) => {
        removerToken();

        dispatch(sessaoEncerrada());
        dispatch(limparAnuncio());
    };
