import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { LuImage } from 'react-icons/lu'
import type { AnuncioResumo, Perfil } from '../../types'
import { formatarPreco } from '../../utils/formatters'
import styles from './CardAnuncio.module.css'
import { http } from '../../api/client'

interface CardAnuncioProps {
    anuncio: AnuncioResumo
}

export function CardAnuncio({ anuncio }: CardAnuncioProps) {
    const isDoacao = anuncio.modalidade === 'doacao'
    const [imgError, setImgError] = useState(false)
    const [perfil, setPerfil] = useState<Perfil>()

    useEffect(() => {
            http.get<Perfil>(`/usuarios/${anuncio.anunciante.id}`)
            .then(setPerfil)
            .catch((err) => console.error('Erro ao buscar perfil', err))
    }, [])

    return (
        <Link to={`/anuncios/${anuncio.id}`} className={styles.card}>
            <div className={styles.imageWrapper}>
                {!imgError && anuncio.capaUrl ? (
                    <img
                        src={anuncio.capaUrl}
                        alt={anuncio.titulo}
                        className={styles.image}
                        loading="lazy"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className={styles.placeholder}>
                        <LuImage size={36} />
                        <span>Sem foto</span>
                    </div>
                )}
                <span className={styles.badge}>{anuncio.categoria.nome}</span>
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>{anuncio.titulo}</h3>

                <span className={`${styles.price} ${isDoacao ? styles.priceDoacao : ''}`}>
                    {formatarPreco(anuncio.preco)}
                </span>

                <div className={styles.footer}>
                    <Link to={`/usuarios/${anuncio.anunciante.id}`} className={styles.user}>
                        <div className={styles.user}>
                            {perfil?.fotoUrl ? (
                            <img
                                src={perfil.fotoUrl}
                                alt={perfil.nome}
                                className={styles.userAvatar}
                            />
                            ) :
                            (<span className={styles.userAvatar}>
                                {anuncio.anunciante.nome.charAt(0).toUpperCase()}
                            </span>)}
                            <span className={styles.userName}>{anuncio.anunciante.nome}</span>
                        </div>
                    </Link>
                </div>
            </div>
        </Link>
    )
}