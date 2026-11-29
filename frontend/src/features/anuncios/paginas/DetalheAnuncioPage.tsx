import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
    useAppDispatch,
    useAppSelector,
} from '../../../app/hooks';

import {
    buscarAnuncioThunk,
    selecionarAnuncioAtual,
    selecionarErroBusca,
    selecionarStatusBusca,
} from '../anunciosSlice';

import SeletorEstado from '../componentes/SeletorEstado';

import {
    DetalheAnuncio,
} from '../../busca/pages/DetalheAnuncio';

export default function DetalheAnuncioPage() {
    const id = Number(useParams().id);

    const dispatch = useAppDispatch();

    const anuncio = useAppSelector(
        selecionarAnuncioAtual,
    );

    const status = useAppSelector(
        selecionarStatusBusca,
    );

    const erro = useAppSelector(
        selecionarErroBusca,
    );

    const usuarioId = useAppSelector(
        (estado) => estado.auth.usuario?.id,
    );

    const idValido =
        Number.isInteger(id) && id > 0;

    useEffect(() => {
        if (idValido) {
            void dispatch(buscarAnuncioThunk(id));
        }
    }, [dispatch, id, idValido]);

    if (!idValido) {
        return (
            <DetalheAnuncio
                anuncio={null}
                carregando={false}
                erro="Anúncio inválido."
            />
        );
    }

    const anuncioAtual =
        anuncio?.id === id ? anuncio : null;

    const carregando =
        status === 'carregando' ||
        status === 'idle' ||
        (!anuncioAtual && status === 'sucesso');

    const dono =
        anuncioAtual !== null &&
        anuncioAtual.anunciante.id === usuarioId;

    return (
        <DetalheAnuncio
            anuncio={anuncioAtual}
            carregando={carregando}
            erro={erro?.mensagem ?? null}
            acoesDono={
                dono && anuncioAtual ? (
                    <div className="painel-dono">
                        <SeletorEstado
                            anuncio={anuncioAtual}
                        />

                        <Link
                            className="btn btn-primario"
                            to={
                                `/anuncios/${anuncioAtual.id}/editar`
                            }
                        >
                            Editar anúncio
                        </Link>
                    </div>
                ) : undefined
            }
        />
    );
}
