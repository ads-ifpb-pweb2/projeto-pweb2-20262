package br.edu.ifpb.marketplace;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

class InteresseTest extends IntegracaoBase {

    private Resposta adicionar(long anuncioId, String token) {
        return api.enviar(HttpMethod.PUT, "/interesses/" + anuncioId, token, r -> {
        });
    }

    private Resposta tirar(long anuncioId, String token) {
        return api.enviar(HttpMethod.DELETE, "/interesses/" + anuncioId, token, r -> {
        });
    }

    @Test
    void adicionaListaERemove() {
        String token = outroEstudante();
        assertThat(api.get("/interesses", token).<List<Object>>json("$")).isEmpty();

        Resposta primeiro = adicionar(13, token);
        adicionar(1, token);

        assertThat(primeiro.status()).isEqualTo(200);
        assertThat(primeiro.<Integer>json("$.anuncio.id")).isEqualTo(13);
        assertThat(primeiro.<String>json("$.estadoAoAdicionar")).isEqualTo("ativo");
        assertThat(primeiro.<String>json("$.adicionadoEm")).isNotBlank();
        assertThat(api.get("/interesses", token).<List<Integer>>json("$[*].anuncio.id")).containsExactly(1, 13);

        assertThat(tirar(13, token).status()).isEqualTo(204);
        assertThat(tirar(13, token).status()).isEqualTo(204);
        assertThat(api.get("/interesses", token).<List<Integer>>json("$[*].anuncio.id")).containsExactly(1);
    }

    @Test
    void cadaEstudanteTemASuaLista() {
        adicionar(1, outroEstudante());

        assertThat(api.get("/interesses", outroEstudante()).<List<Object>>json("$")).isEmpty();
    }

    @Test
    void mostraQueOAnuncioMudouDeEstadoMesmoAdicionandoDeNovo() {
        String token = outroEstudante();
        adicionar(2, token);
        api.patchJson("/anuncios/2/estado", login(ESTUDANTE), "{\"estado\": \"reservado\"}");
        adicionar(2, token);

        Resposta r = api.get("/interesses", token);

        assertThat(r.<List<Object>>json("$")).hasSize(1);
        assertThat(r.<String>json("$[0].estadoAoAdicionar")).isEqualTo("ativo");
        assertThat(r.<String>json("$[0].anuncio.estado")).isEqualTo("reservado");
        assertThat(r.<Boolean>json("$[0].anuncio.removido")).isFalse();
    }

    @Test
    void mostraQueOAnuncioFoiRemovidoSemOMotivo() {
        String token = outroEstudante();
        adicionar(14, token);
        api.postJson("/admin/anuncios/14/remocao", administrador(), "{\"motivo\": \"Motivo reservado ao dono\"}");

        Resposta r = api.get("/interesses", token);

        assertThat(r.<Boolean>json("$[0].anuncio.removido")).isTrue();
        assertThat(r.corpo()).doesNotContain("Motivo reservado ao dono");
        assertThat(adicionar(14, outroEstudante()).status()).isEqualTo(404);
    }

    @Test
    void naoAceitaOProprioAnuncioNemAnuncioInexistente() {
        assertThat(adicionar(1, login(ESTUDANTE)).status()).isEqualTo(403);
        assertThat(adicionar(999, outroEstudante()).status()).isEqualTo(404);
    }

    @Test
    void exigeTokenDeEstudante() {
        assertThat(api.get("/interesses", null).status()).isEqualTo(401);
        assertThat(api.get("/interesses", administrador()).status()).isEqualTo(403);
    }
}
