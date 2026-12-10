package br.edu.ifpb.marketplace;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

import br.edu.ifpb.marketplace.Api.Formulario;

class AdministracaoTest extends IntegracaoBase {

    private Resposta listar(String query) {
        return api.get("/admin/anuncios?tamanho=50" + query, administrador());
    }

    private Resposta remover(long id, String token, String motivo) {
        return api.postJson("/admin/anuncios/" + id + "/remocao", token, "{\"motivo\": \"" + motivo + "\"}");
    }

    /** Anúncio próprio do teste, para não mexer nas contagens da carga depois de removido. */
    private long criarAnuncio(String token, String titulo) {
        return api.multipart(HttpMethod.POST, "/anuncios", token, new Formulario()
                .campo("titulo", titulo)
                .campo("descricao", "Descrição")
                .campo("modalidade", "doacao")
                .campo("estadoConservacao", "usado")
                .campo("categoriaId", 1)
                .campo("localEntrega", "Biblioteca")
                .arquivo("fotos", foto("anuncio-10-1.jpg"), "foto.jpg")).<Integer>json("$.id");
    }

    @Test
    void cadaPapelTemOSeuLogin() {
        String corpo = "{\"email\": \"%s\", \"senha\": \"senha123\"}";

        Resposta admin = api.postJson("/auth/admin/login", null, corpo.formatted(ADMINISTRADOR));

        assertThat(admin.status()).isEqualTo(200);
        assertThat(admin.<String>json("$.usuario.papel")).isEqualTo("administrador");
        assertThat(admin.<Object>json("$.usuario.curso")).isNull();
        assertThat(api.postJson("/auth/admin/login", null, corpo.formatted(ESTUDANTE)).status()).isEqualTo(401);
        assertThat(api.postJson("/auth/login", null, corpo.formatted(ADMINISTRADOR)).status()).isEqualTo(401);
    }

    @Test
    void separaAsPermissoesDosPapeis() {
        String admin = administrador();

        assertThat(api.get("/admin/anuncios", null).status()).isEqualTo(401);
        assertThat(api.get("/admin/anuncios", login(ESTUDANTE)).status()).isEqualTo(403);
        assertThat(remover(1, login(ESTUDANTE), "x").status()).isEqualTo(403);
        assertThat(api.get("/anuncios?modalidade=venda", admin).status()).isEqualTo(403);
        assertThat(api.get("/usuarios/eu", admin).<String>json("$.email")).isEqualTo(ADMINISTRADOR);
    }

    @Test
    void listaAnunciosEmQualquerEstadoDosMaisRecentesParaOsMaisAntigos() {
        Resposta r = listar("");

        assertThat(r.<List<String>>json("$.itens[*].estado"))
                .contains("ativo", "pausado", "reservado", "vendido", "concluido");
        List<String> datas = r.json("$.itens[*].publicadoEm");
        assertThat(datas).isSortedAccordingTo((a, b) -> b.compareTo(a));
        assertThat(listar("&direcao=asc").<Integer>json("$.itens[0].id")).isEqualTo(1);
    }

    @Test
    void filtraPorModalidadeCategoriaEEstado() {
        assertThat(listar("&modalidade=venda&estado=vendido").<List<Integer>>json("$.itens[*].id")).containsExactly(5);
        assertThat(listar("&categoria=nao-existe").<Integer>json("$.total")).isZero();
        assertThat(listar("&estado=xyz").status()).isEqualTo(400);
    }

    @Test
    void buscaNoTituloSemDiferenciarMaiusculasNemAcentos() {
        assertThat(listar("&busca=MECANICO").<List<Integer>>json("$.itens[*].id")).containsExactly(3);
        assertThat(listar("&busca=CIENTÍFICA").<List<Integer>>json("$.itens[*].id")).containsExactly(5);
        // % e _ não são curingas
        assertThat(listar("&busca=_").<Integer>json("$.total")).isZero();
    }

    @Test
    void removeComMotivoESoODonoContinuaVendo() {
        String dono = outroEstudante();
        String admin = administrador();
        long id = criarAnuncio(dono, "Anúncio irregular");
        int usuarioId = api.get("/usuarios/eu", dono).json("$.id");
        assertThat(api.get("/admin/anuncios/" + id, admin).<String>json("$.titulo")).isEqualTo("Anúncio irregular");

        assertThat(remover(id, admin, "  Item proibido  ").status()).isEqualTo(204);

        // Some para o administrador, na busca e para os outros estudantes
        assertThat(api.get("/admin/anuncios/" + id, admin).status()).isEqualTo(404);
        assertThat(listar("&busca=irregular").<Integer>json("$.total")).isZero();
        assertThat(api.get("/anuncios?modalidade=doacao&tamanho=50", dono).<List<Integer>>json("$.itens[*].id"))
                .doesNotContain((int) id);
        assertThat(api.get("/anuncios/" + id, login(ESTUDANTE)).status()).isEqualTo(404);
        assertThat(api.get("/usuarios/" + usuarioId + "/anuncios", login(ESTUDANTE)).<Integer>json("$.total")).isZero();

        // O dono vê o anúncio e o motivo
        Resposta meus = api.get("/usuarios/" + usuarioId + "/anuncios", dono);
        assertThat(meus.<Boolean>json("$.itens[0].removido")).isTrue();
        assertThat(meus.<String>json("$.itens[0].motivoRemocao")).isEqualTo("Item proibido");
        Resposta detalhe = api.get("/anuncios/" + id, dono);
        assertThat(detalhe.<Boolean>json("$.removido")).isTrue();
        assertThat(detalhe.<String>json("$.motivoRemocao")).isEqualTo("Item proibido");

        // Mas não consegue reativar, e não dá para remover de novo
        assertThat(api.patchJson("/anuncios/" + id + "/estado", dono, "{\"estado\": \"ativo\"}").status())
                .isEqualTo(403);
        assertThat(remover(id, admin, "De novo").status()).isEqualTo(404);
    }

    @Test
    void remocaoExigeMotivo() {
        Resposta r = remover(1, administrador(), "  ");

        assertThat(r.status()).isEqualTo(400);
        assertThat(r.<String>json("$.campos.motivo")).isEqualTo("Obrigatório.");
        assertThat(remover(1, administrador(), "x".repeat(501)).status()).isEqualTo(400);
    }
}
