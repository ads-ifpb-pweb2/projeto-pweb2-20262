import { requisitar } from '../../api/client';

import {
    montarFormDataCriar,
    montarFormDataEditar,
} from './formData';

import type {
    AnuncioDetalhe,
    Categoria,
    EntradaCriar,
    EntradaEditar,
    EstadoAnuncio,
    OpcaoEstadoConservacao,
} from './tipos';

export { API_URL } from '../../api/client';

// Busca os detalhes de um anúncio.
export function buscarAnuncio(
    id: number,
    token: string | null,
) {
    return requisitar<AnuncioDetalhe>(
        `/anuncios/${id}`,
        { token },
    );
}

// Cria um anúncio utilizando multipart/form-data.
export function criarAnuncio(
    entrada: EntradaCriar,
    token: string | null,
) {
    return requisitar<AnuncioDetalhe>(
        '/anuncios',
        {
            metodo: 'POST',
            token,
            formData: montarFormDataCriar(entrada),
        },
    );
}

// Atualiza um anúncio existente.
export function editarAnuncio(
    entrada: EntradaEditar,
    token: string | null,
) {
    return requisitar<AnuncioDetalhe>(
        `/anuncios/${entrada.id}`,
        {
            metodo: 'PUT',
            token,
            formData: montarFormDataEditar(entrada),
        },
    );
}

// Altera o estado do anúncio.
export function alterarEstadoAnuncio(
    id: number,
    estado: EstadoAnuncio,
    token: string | null,
) {
    return requisitar<AnuncioDetalhe>(
        `/anuncios/${id}/estado`,
        {
            metodo: 'PATCH',
            token,
            json: { estado },
        },
    );
}

// Lista as categorias disponíveis.
export function listarCategorias() {
    return requisitar<Categoria[]>(
        '/categorias',
        { publico: true },
    );
}

// Lista os estados de conservação.
export function listarEstadosConservacao() {
    return requisitar<OpcaoEstadoConservacao[]>(
        '/estados-conservacao',
        { publico: true },
    );
}
