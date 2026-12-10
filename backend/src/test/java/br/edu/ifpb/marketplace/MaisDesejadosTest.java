package br.edu.ifpb.marketplace;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.simple.JdbcClient;

class MaisDesejadosTest extends IntegracaoBase {

    @Autowired
    JdbcClient jdbc;

    /** Vendas 13 (3 interessados) e 1 (1), e doação 10 (2). */
    @BeforeEach
    void criarInteresses() {
        jdbc.sql("DELETE FROM interesse").update();
        jdbc.sql("UPDATE anuncio SET estado = 'ativo' WHERE id = 13").update();
        interessar(13, 10, 1);
        interessar(13, 10);
        interessar(13);
    }

    private String interessar(long... ids) {
        String token = outroEstudante();
        for (long id : ids) {
            assertThat(api.enviar(HttpMethod.PUT, "/interesses/" + id, token, r -> {
            }).status()).isEqualTo(200);
        }
        return token;
    }

    private Resposta ranking(String query) {
        return api.get("/anuncios/mais-desejados" + query, null);
    }

    @Test
    void ordenaPelaQuantidadeDeInteressadosSemExigirToken() {
        Resposta r = ranking("");

        assertThat(r.status()).isEqualTo(200);
        assertThat(r.<List<Integer>>json("$.itens[*].anuncio.id")).containsExactly(13, 10, 1);
        assertThat(r.<List<Integer>>json("$.itens[*].interessados")).containsExactly(3, 2, 1);
        assertThat(r.<List<Integer>>json("$.itens[*].posicao")).containsExactly(1, 2, 3);
        assertThat(r.<Integer>json("$.total")).isEqualTo(3);
        assertThat(r.<String>json("$.itens[0].anuncio.anunciante.nome")).isEqualTo("Estudante de Exemplo");
    }

    @Test
    void filtraPorModalidadeECategoria() {
        assertThat(ranking("?modalidade=venda").<List<Integer>>json("$.itens[*].anuncio.id")).containsExactly(13, 1);
        assertThat(ranking("?modalidade=doacao&categoria=eletronicos").<List<Integer>>json("$.itens[*].anuncio.id"))
                .containsExactly(10);
        assertThat(ranking("?categoria=nao-existe").<Integer>json("$.total")).isZero();
    }

    @Test
    void aPosicaoContinuaNaPaginaSeguinte() {
        interessar(2, 4, 7);

        Resposta r = ranking("?pagina=2&tamanho=5");

        assertThat(r.<Integer>json("$.total")).isEqualTo(6);
        assertThat(r.<Integer>json("$.totalPaginas")).isEqualTo(2);
        assertThat(r.<List<Integer>>json("$.itens[*].posicao")).containsExactly(6);
    }

    @Test
    void ignoraInteressesComMaisDe30Dias() {
        jdbc.sql("""
                UPDATE interesse SET adicionado_em = strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-31 days')
                 WHERE anuncio_id = 13""").update();

        assertThat(ranking("").<List<Integer>>json("$.itens[*].anuncio.id")).containsExactly(10, 1);
    }

    @Test
    void soMostraAnunciosAtivos() {
        api.patchJson("/anuncios/13/estado", login(ESTUDANTE), "{\"estado\": \"pausado\"}");

        assertThat(ranking("").<List<Integer>>json("$.itens[*].anuncio.id")).containsExactly(10, 1);
    }
}
