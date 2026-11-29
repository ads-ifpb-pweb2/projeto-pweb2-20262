import { useAppSelector } from '../../app/hooks'
import styles from '../Perfil/PerfilLayout.module.css'
import { Input } from '../../components/Input'
import { useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import type { UsuarioLogado, UsuarioPayload } from '../../types';
import { http } from '../../api/client';
import { useNavigate } from 'react-router-dom';

export function PerfilEditar()
{
    const navigate = useNavigate();
    const loggedUser = useAppSelector((state) => state.auth.usuario)
    const [imagemSelecionada, setimagemSelecionada] = useState(null);

    const [nome, setNome] = useState('');
    const [user, setUser] = useState<UsuarioLogado>(loggedUser!);
    const [erroCampo, setErroCampo] = useState('');
    const [telefone, setTelefone] = useState('');

    useEffect(() => {
        http.get<UsuarioLogado>('/usuarios/eu')
        .then(setUser)
    })

    async function handleSubmit() 
    {
        let finalNome = user!.nome;
        let finalTelefone = user!.telefone;

        try
        {
            let hasBeenUpdated = false;

            if (nome != '')
            {
                finalNome = nome;
            }

            if (telefone != '')
            {
                finalTelefone = telefone;
            }
           
            const dados: UsuarioPayload = {
                nome: finalNome,
                cursoId: user!.curso.id,
                telefone: finalTelefone
            }

            if (finalNome != user?.nome || finalTelefone != user?.telefone)
            {
                await http.put<UsuarioPayload>('usuarios/eu', dados)

                hasBeenUpdated = true;
            }

            if (imagemSelecionada)
            {
                const formData: FormData = new FormData();
                formData.append('foto', imagemSelecionada)
                
                const dados = await http.put('usuarios/eu/foto', formData);

                hasBeenUpdated = true;
            }

            if (hasBeenUpdated)
            {
                setErroCampo('');
                const newUser = await http.get<UsuarioLogado>('/usuarios/eu')
                setUser(newUser)

                navigate('/perfil');
            }

            else
            {
                setErroCampo('Você tem que editar pelomenos uma opção para proseguir')
            }
        }

        catch(err)
        {
            console.log("Erro ao salvar modificações: ", err);
        }
    }

    return (
        <div>
            <div className={styles.profile}>
                <div className={styles.userImage}>
                    {
                        imagemSelecionada ?
                        (<img src={URL.createObjectURL(imagemSelecionada)} alt="Arquivo inválido" className={styles.avatar}/>) :
                        (user?.fotoUrl ?
                        (<img src={user.fotoUrl}alt={user.nome} className={styles.avatar}/>) :
                        (<div className={styles.nameIcon}>{user?.nome.charAt(0).toUpperCase()}</div>))
                    }
                </div>
                <div className={styles.generalInfo}>
                    <div>
                        <label className={styles.text}>Nome: </label>
                            <Input className={styles.input}
                            type="text"
                            placeholder="Digite o seu nome"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                        />
                    </div>
                    <p className={styles.text}>{user?.curso.nome}</p>
                    <p className={styles.text}>{user?.telefone ? (user.telefone) : ('Telefone não informado')}</p>
                    <div>
                        <label className={styles.text}>Telefone: </label>
                        <Input className={styles.input}
                            type="text"
                            placeholder="Digite o seu número de telefone"
                            value={telefone}
                            onChange={(e) => setTelefone(e.target.value)}
                        />
                        <p className={styles.erroAviso}>{erroCampo}</p>
                    </div>
                    <div>
                    <input
                        type="file"
                        name="newImage"
                        accept="image/*"
                        className={styles.input}
                        onChange={(e) => {
                        setimagemSelecionada(e.target.files[0]);
                        }}
                    />
                    </div>
                    <Button type="submit" onClick={handleSubmit}>
                        Confirmar alterações
                    </Button>
                </div>
            </div>
        </div>
    )
}