
import { Link } from 'react-router-dom';

import estilos from './NotFound.module.css';

export function NotFound() {
    return (
        <main className={estilos.pagina}>
            <section className={estilos.conteudo}>

                <span
                    className={estilos.codigo}
                    aria-hidden="true"
                >
                    404
                </span>

                <h1>Página não encontrada</h1>

                <p>
                    A página que você está procurando
                    não existe ou pode ter sido removida.
                </p>

                <Link
                    to="/vendas"
                    className={estilos.botao}
                >
                    Voltar para o marketplace
                </Link>

            </section>
        </main>
    );
}
