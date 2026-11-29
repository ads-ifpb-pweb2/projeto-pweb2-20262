import {
    ErroApi as ErroHttp,
} from '../../api/client';

import type { ErroApi } from './tipos';

export function erroDeRede(): ErroApi {
    return {
        status: 0,
        mensagem:
            'Não foi possível conectar ao servidor. Verifique se a API está rodando.',
        campos: {},
    };
}

// Converte o erro do cliente HTTP
// para o formato utilizado pelo Redux de anúncios.
export function normalizarErro(
    e: unknown,
): ErroApi {
    if (e instanceof ErroHttp) {
        return {
            status: e.status,
            mensagem: e.message,
            campos: e.campos,
        };
    }

    if (
        e &&
        typeof e === 'object' &&
        'status' in e &&
        'mensagem' in e
    ) {
        const erro = e as ErroApi;

        return {
            status: erro.status,
            mensagem: erro.mensagem,
            campos: erro.campos ?? {},
        };
    }

    return {
        status: 0,
        mensagem:
            e instanceof Error
                ? e.message
                : 'Erro inesperado.',
        campos: {},
    };
}

export function mensagemPadrao(
    status: number,
): string {
    switch (status) {
        case 401:
            return 'Sessão expirada. Entre novamente.';
        case 403:
            return 'Só o anunciante pode fazer isso.';
        case 404:
            return 'Anúncio não encontrado.';
        case 413:
            return 'Cada foto pode ter no máximo 5 MB.';
        default:
            return 'Não foi possível concluir a operação.';
    }
}
