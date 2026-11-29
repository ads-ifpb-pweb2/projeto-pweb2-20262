import { requisitar } from '../../../api/client';

import type {
    AnuncioDetalhe,
    AnuncioResumo,
    Categoria,
    FiltrosAnuncios,
    Pagina,
} from '../types/anuncio';

// Busca as categorias do marketplace.
export async function buscarCategorias(
    signal?: AbortSignal,
): Promise<Categoria[]> {
    return requisitar<Categoria[]>(
        '/categorias',
        {
            publico: true,
            signal,
        },
    );
}

// Busca anúncios utilizando filtros e paginação.
export async function buscarAnuncios(
    filtros: FiltrosAnuncios,
    token: string,
    signal?: AbortSignal,
): Promise<Pagina<AnuncioResumo>> {
    const parametros = new URLSearchParams();

    parametros.set(
        'modalidade',
        filtros.modalidade,
    );

    if (filtros.categoria) {
        parametros.set(
            'categoria',
            filtros.categoria,
        );
    }

    if (filtros.modalidade === 'venda') {
        if (filtros.precoMin !== undefined) {
            parametros.set(
                'precoMin',
                String(filtros.precoMin),
            );
        }

        if (filtros.precoMax !== undefined) {
            parametros.set(
                'precoMax',
                String(filtros.precoMax),
            );
        }
    }

    const ordem =
        filtros.modalidade === 'doacao'
            ? 'data'
            : filtros.ordem ?? 'data';

    parametros.set('ordem', ordem);

    parametros.set(
        'direcao',
        filtros.direcao ?? 'desc',
    );

    parametros.set(
        'pagina',
        String(filtros.pagina ?? 1),
    );

    parametros.set(
        'tamanho',
        String(filtros.tamanho ?? 10),
    );

    return requisitar<Pagina<AnuncioResumo>>(
        `/anuncios?${parametros.toString()}`,
        {
            token,
            signal,
        },
    );
}

// Busca os detalhes de um anúncio.
export async function buscarAnuncioPorId(
    id: number,
    token: string,
    signal?: AbortSignal,
): Promise<AnuncioDetalhe> {
    return requisitar<AnuncioDetalhe>(
        `/anuncios/${id}`,
        {
            token,
            signal,
        },
    );
}
