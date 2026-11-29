import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

import type { Usuario } from '../../tipos/api';

import type {
    EstadoAuth,
    ErroAuth,
    UsuarioSessao,
} from './tipos';

const estadoInicial: EstadoAuth = {
    usuario: null,
    token: null,
    status: 'verificando',
    erro: null,
};

// Remove a URL temporária da foto do usuário.
function prepararUsuario(usuario: Usuario): UsuarioSessao {
    return {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        curso: usuario.curso,
        telefone: usuario.telefone,
        papel: usuario.papel,
    };
}

const authSlice = createSlice({
    name: 'auth',

    initialState: estadoInicial,

    reducers: {
        iniciarAutenticacao(estado) {
            estado.status = 'carregando';
            estado.erro = null;
        },

        iniciarVerificacao(estado) {
            estado.status = 'verificando';
            estado.erro = null;
        },

        autenticacaoSucesso(
            estado,
            acao: PayloadAction<{
                usuario: Usuario;
                token: string;
            }>,
        ) {
            estado.usuario = prepararUsuario(
                acao.payload.usuario,
            );

            estado.token = acao.payload.token;
            estado.status = 'autenticado';
            estado.erro = null;
        },

        autenticacaoFalha(
            estado,
            acao: PayloadAction<ErroAuth>,
        ) {
            estado.usuario = null;
            estado.token = null;
            estado.status = 'anonimo';
            estado.erro = acao.payload;
        },

        sessaoEncerrada(estado) {
            estado.usuario = null;
            estado.token = null;
            estado.status = 'anonimo';
            estado.erro = null;
        },

        limparErroAuth(estado) {
            estado.erro = null;
        },

        usuarioAtualizado(
            estado,
            acao: PayloadAction<Usuario>,
        ) {
            if (
                estado.usuario?.id === acao.payload.id
            ) {
                estado.usuario = prepararUsuario(
                    acao.payload,
                );
            }
        },
    },
});

export const {
    iniciarAutenticacao,
    iniciarVerificacao,
    autenticacaoSucesso,
    autenticacaoFalha,
    sessaoEncerrada,
    limparErroAuth,
    usuarioAtualizado,
} = authSlice.actions;

export default authSlice.reducer;