package br.edu.ifpb.marketplace.usuario;

public final class Telefone {

    /** De 8 a 20 caracteres entre números, espaços, parênteses, + e -. Aceita vazio, que o {@code @NotBlank} já recusa. */
    public static final String REGEX = "^$|^[0-9()+\\-\\s]{8,20}$";
    public static final String MENSAGEM = "Use de 8 a 20 caracteres: números, espaços, parênteses, + e -.";

    private Telefone() {
    }
}
