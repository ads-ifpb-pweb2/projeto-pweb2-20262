import type { ErroResposta } from '../tipos/api';

export const API_URL =
    import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

const CHAVE_TOKEN = 'token';

export const EVENTO_SESSAO_EXPIRADA = 'auth:sessao-expirada';

// Recupera o token armazenado no navegador.
export function obterToken(): string | null {
    return localStorage.getItem(CHAVE_TOKEN);
}

// Armazena o token após login ou cadastro.
export function salvarToken(token: string): void {
    localStorage.setItem(CHAVE_TOKEN, token);
}

// Remove o token após logout ou expiração da sessão.
export function removerToken(): void {
    localStorage.removeItem(CHAVE_TOKEN);
}

// Representa os erros retornados pela API.
export class ErroApi extends Error {
    status: number;
    campos: Record<string, string>;

    constructor(
        status: number,
        mensagem: string,
        campos: Record<string, string> = {},
    ) {
        super(mensagem);
        this.name = 'ErroApi';
        this.status = status;
        this.campos = campos;
    }
}

// Normaliza erros para um formato conhecido.
export function comoErroApi(erro: unknown): ErroApi {
    if (erro instanceof ErroApi) {
        return erro;
    }

    return new ErroApi(
        0,
        'Algo deu errado. Tente novamente.',
    );
}

// Mensagens utilizadas quando a API não retorna detalhes.
function mensagemPadrao(status: number): string {
    switch (status) {
        case 400:
            return 'Verifique os dados informados.';
        case 401:
            return 'Sessão expirada. Faça login novamente.';
        case 403:
            return 'Você não tem permissão para esta ação.';
        case 404:
            return 'Recurso não encontrado.';
        case 409:
            return 'Os dados informados já estão cadastrados.';
        case 413:
            return 'Arquivo grande demais.';
        default:
            return 'Algo deu errado. Tente novamente.';
    }
}

// Converte uma resposta HTTP de erro em ErroApi.
async function lerErro(resposta: Response): Promise<ErroApi> {
    try {
        const corpo = await resposta.json() as Partial<ErroResposta>;

        return new ErroApi(
            resposta.status,
            corpo.mensagem ?? mensagemPadrao(resposta.status),
            corpo.campos ?? {},
        );
    } catch {
        return new ErroApi(
            resposta.status,
            mensagemPadrao(resposta.status),
        );
    }
}

// Configurações possíveis de uma requisição.
export interface OpcoesRequisicao {
    metodo?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    json?: unknown;
    formData?: FormData;
    publico?: boolean;
    signal?: AbortSignal;
    token?: string | null;
}

// Função central de comunicação com o backend.
export async function requisitar<T>(
    caminho: string,
    opcoes: OpcoesRequisicao = {},
): Promise<T> {
    const cabecalhos = new Headers();

    const token = opcoes.publico
        ? null
        : opcoes.token === undefined
            ? obterToken()
            : opcoes.token;

    // Adiciona a autenticação nas rotas protegidas.
    if (token) {
        cabecalhos.set('Authorization', `Bearer ${token}`);
    }

    let corpo: BodyInit | undefined;

    // Upload de arquivos.
    if (opcoes.formData) {
        corpo = opcoes.formData;
    } else if (opcoes.json !== undefined) {
        cabecalhos.set('Content-Type', 'application/json');
        corpo = JSON.stringify(opcoes.json);
    }

    let resposta: Response;

    try {
        resposta = await fetch(`${API_URL}${caminho}`, {
            method: opcoes.metodo ?? 'GET',
            headers: cabecalhos,
            body: corpo,
            signal: opcoes.signal,
        });
    } catch (erro) {
        if (opcoes.signal?.aborted) {
            throw erro;
        }

        throw new ErroApi(
            0,
            'Não foi possível conectar ao servidor. Verifique se a API está no ar.',
        );
    }

    // Trata uma sessão inválida ou expirada.
    if (
        resposta.status === 401 &&
        !opcoes.publico &&
        token &&
        token === obterToken()
    ) {
        removerToken();

        window.dispatchEvent(
            new Event(EVENTO_SESSAO_EXPIRADA),
        );
    }

    // Trata os demais erros da API.
    if (!resposta.ok) {
        throw await lerErro(resposta);
    }

    // Algumas requisições podem não retornar conteúdo.
    if (resposta.status === 204) {
        return undefined as T;
    }

    return await resposta.json() as T;
}
