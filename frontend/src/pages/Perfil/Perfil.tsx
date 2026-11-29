import { useEffect, useState } from 'react'
import { useAppSelector } from '../../app/hooks'
import styles from './PerfilLayout.module.css'
import { PerfilAnuncio } from './PerfilAnuncio'
import { Link } from 'react-router-dom'
import type { UsuarioLogado } from '../../types'
import { http } from '../../api/client'

export function Perfil() {
    const loggedUser = useAppSelector((state) => state.auth.usuario)
    const [user, setUser] = useState<UsuarioLogado>(loggedUser!);
    useEffect(() => {
        http.get<UsuarioLogado>('/usuarios/eu')
        .then(setUser)
    })

    return (
        <div>
            <div className={styles.profile}>
                <div className={styles.userImage}>
                    {user?.fotoUrl ?
                    (<img src={user.fotoUrl}alt={user.nome} className={styles.avatar}/>) :
                    (<div className={styles.nameIcon}>{user?.nome.charAt(0).toUpperCase()}</div>)}
                </div>
                <div className={styles.generalInfo}>
                    <p className={styles.text}>{user?.nome}</p>
                    <p className={styles.text}>{user?.curso.nome}</p>
                    <p className={styles.text}>{user?.telefone ? (user.telefone) : ('Telefone não informado')}</p>
                    <Link to='editar' className={styles.link}>Editar Perfil</Link>
                </div>
            </div>
            <div>
                <div className={styles.anuncios}>  
                    <PerfilAnuncio id = {user!.id} anuncio = {'doacao'}/>
                </div>
                <div className={styles.anuncios}>
                    <PerfilAnuncio id = {user!.id} anuncio = {'venda'}/>
                </div>
            </div>
        </div>
    )
}