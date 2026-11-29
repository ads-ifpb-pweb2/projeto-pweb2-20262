
import type { Usuario } from '../../tipos/api';

export interface DadosLogin {
    email: string;
    senha: string;
}

export interface DadosCadastro {
    nome: string;
    email: string;
    senha: string;
    cursoId: number;
    telefone?: string;
}

export interface RespostaAuth {
    token: string;
    expiraEm: string;
    usuario: Usuario;
}

export type UsuarioSessao = Omit<Usuario, 'fotoUrl'>;

export interface ErroAuth {
    status: number;
    mensagem: string;
    campos: Record<string, string>;
}

export type StatusAuth =
    | 'verificando'
    | 'carregando'
    | 'autenticado'
    | 'anonimo';

export interface EstadoAuth {
    usuario: UsuarioSessao | null;
    token: string | null;
    status: StatusAuth;
    erro: ErroAuth | null;
}
