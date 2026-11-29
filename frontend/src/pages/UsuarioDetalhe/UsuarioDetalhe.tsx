import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { http } from '../../api/client'
import type { Perfil } from '../../types'
import styles from '../Perfil/PerfilLayout.module.css'
import { PerfilAnuncio } from '../Perfil/PerfilAnuncio'

export function UsuarioDetalhe() {
    const { id } = useParams();

    const [perfil, setperfil] = useState<Perfil>()
    
    useEffect(() => {
        http.get<Perfil>(`/usuarios/${id}`)
            .then(setperfil)
            .catch((err) => console.error('Erro ao buscar perfil', err))
    }, [])

    return (
        <div>
            <div className={styles.profile}>
                <div className={styles.perfilImage}>
                    {perfil?.fotoUrl ?
                    (<img src={perfil.fotoUrl}alt={perfil.nome} className={styles.avatar}/>) :
                    (<div className={styles.nameIcon}>{perfil?.nome.charAt(0).toUpperCase()}</div>)}
                </div>
                <div className={styles.generalInfo}>
                    <p className={styles.text}>{perfil?.nome}</p>
                    <p className={styles.text}>{perfil?.curso.nome}</p>
                    <p className={styles.text}>{perfil?.telefone ? (perfil.telefone) : ('Telefone não informado')}</p>
                </div>
            </div>
            <div>
                <div className={styles.anuncios}>  
                    <PerfilAnuncio id = {id} anuncio = {'doacao'}/>
                </div>
                <div className={styles.anuncios}>
                    <PerfilAnuncio id = {id} anuncio = {'venda'}/>
                </div>
            </div>
        </div>
    )
}