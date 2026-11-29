import { useAnuncios } from '../../hooks/useAnuncios'
import { CardAnuncio } from '../../components/CardAnuncio/CardAnuncio'
import { Loading } from '../../components/Loading'
import stylesVendas from '../Vendas/Vendas.module.css'
import type { AnuncioUser } from '../../types'

export function PerfilAnuncio(anuncioUser: AnuncioUser)
{   
        const { dados, carregando, erro } = useAnuncios(anuncioUser.anuncio);
    
        const filteredDados = dados?.itens.filter((item) => {
            const userItem = item.anunciante.id == anuncioUser.id ? anuncioUser.id : null;
            return userItem;
        })

    return <div>
                {carregando ? (
                <div className={stylesVendas.status}>
                    <Loading size="lg" />
                </div>
            ) : erro ? (
                <div className={stylesVendas.statusErro}>{erro}</div>
            ) : filteredDados?.length === 0 ? (
                <div className={stylesVendas.status}>Você não possui nenhum anúncio de {anuncioUser.anuncio} no momento.</div>
            ) : (
                <>
                    <div className={stylesVendas.grid}>
                        {filteredDados?.map((anuncio) => (
                            <CardAnuncio key={anuncio.id} anuncio={anuncio} />
                        ))}
                    </div>
                </>
            )}
        </div>
}