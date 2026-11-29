import { requisitar } from '../../api/client';
import type { Curso, Usuario } from '../../tipos/api';

import type {
    DadosLogin,
    DadosCadastro,
    RespostaAuth,
} from './tipos';

// Realiza o login do estudante.
export function realizarLogin(
    dados: DadosLogin,
): Promise<RespostaAuth> {
    return requisitar<RespostaAuth>('/auth/login', {
        metodo: 'POST',
        json: dados,
        publico: true,
    });
}

// Cadastra um novo estudante.
export function realizarCadastro(
    dados: DadosCadastro,
): Promise<RespostaAuth> {
    return requisitar<RespostaAuth>('/auth/cadastro', {
        metodo: 'POST',
        json: dados,
        publico: true,
    });
}

// Recupera os dados do usuário autenticado.
export function buscarUsuarioLogado(
    token: string,
): Promise<Usuario> {
    return requisitar<Usuario>('/usuarios/eu', {
        token,
    });
}

// Recupera os cursos disponíveis para cadastro.
export function buscarCursos(
    signal?: AbortSignal,
): Promise<Curso[]> {
    return requisitar<Curso[]>('/cursos', {
        publico: true,
        signal,
    });
}
