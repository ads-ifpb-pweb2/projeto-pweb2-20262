package br.edu.ifpb.marketplace.admin;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.edu.ifpb.marketplace.anuncio.AnuncioDetalhe;
import br.edu.ifpb.marketplace.anuncio.AnuncioResumo;
import br.edu.ifpb.marketplace.anuncio.AnuncioService;
import br.edu.ifpb.marketplace.anuncio.Direcao;
import br.edu.ifpb.marketplace.anuncio.EstadoAnuncio;
import br.edu.ifpb.marketplace.anuncio.Modalidade;
import br.edu.ifpb.marketplace.comum.Pagina;
import br.edu.ifpb.marketplace.comum.Paginacao;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/admin/anuncios")
@Tag(name = "Administração", description = "Moderação dos anúncios. Exige o token do login de administrador.")
public class AdminController {

    private final AnuncioService anuncios;

    public AdminController(AnuncioService anuncios) {
        this.anuncios = anuncios;
    }

    @GetMapping
    @Operation(summary = "Anúncios de todos os estudantes, em qualquer estado",
            description = "Mais recentes primeiro. Anúncios removidos não aparecem.")
    public Pagina<AnuncioResumo> listar(
            @Parameter(description = "`venda` ou `doacao`") @RequestParam(required = false) Modalidade modalidade,
            @Parameter(description = "Slug da categoria", example = "eletronicos") @RequestParam(required = false) String categoria,
            @Parameter(description = "Estado do anúncio") @RequestParam(required = false) EstadoAnuncio estado,
            @Parameter(description = "Parte do título, sem diferenciar maiúsculas nem acentos") @RequestParam(required = false) String busca,
            @Parameter(description = "`desc` (padrão, mais recentes primeiro) ou `asc`") @RequestParam(required = false) Direcao direcao,
            @Parameter(description = "A partir de 1. Padrão: 1") @RequestParam(required = false) Integer pagina,
            @Parameter(description = "5, 10, 25 ou 50. Padrão: 10") @RequestParam(required = false) Integer tamanho) {
        return anuncios.paraModeracao(modalidade, categoria, estado, busca, direcao, Paginacao.de(pagina, tamanho));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detalhe do anúncio, em qualquer estado")
    @ApiResponse(responseCode = "404", description = "Anúncio não encontrado ou já removido")
    public AnuncioDetalhe detalhe(@PathVariable long id) {
        return anuncios.detalheParaModeracao(id);
    }

    @PostMapping("/{id}/remocao")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove um anúncio, com motivo",
            description = "O anúncio sai de todas as buscas. O anunciante continua vendo o anúncio e o motivo nos "
                    + "próprios anúncios. Não dá para desfazer.")
    @ApiResponse(responseCode = "204", description = "Removido")
    @ApiResponse(responseCode = "400", description = "Sem motivo")
    @ApiResponse(responseCode = "404", description = "Anúncio não encontrado ou já removido")
    public void remover(@PathVariable long id, @Valid @RequestBody RemocaoRequest dados) {
        anuncios.remover(id, dados.motivo().trim());
    }
}
