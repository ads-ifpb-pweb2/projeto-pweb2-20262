import {
    usuarioAtualizado,
} from '../auth/authSlice';

import type {
    AppThunk,
} from '../../app/store';

import type {
    DadosUsuario,
    Usuario,
} from '../../tipos/api';

import {
    atualizarUsuarioLogado,
    enviarFotoPerfil,
} from './servicos/usuariosApi';

// Atualiza os dados do estudante.
export const salvarPerfil =
    (dados: DadosUsuario): AppThunk<Promise<Usuario>> =>
        async (dispatch) => {
            const usuario =
                await atualizarUsuarioLogado(dados);

            dispatch(usuarioAtualizado(usuario));

            return usuario;
        };

// Atualiza a foto de perfil.
export const trocarFotoPerfil =
    (arquivo: File): AppThunk<Promise<Usuario>> =>
        async (dispatch) => {
            const usuario =
                await enviarFotoPerfil(arquivo);

            dispatch(usuarioAtualizado(usuario));

            return usuario;
        };
