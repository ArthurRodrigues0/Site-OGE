
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Sistema de Gerenciamento de Tickets de Suporte Classe principal que gerencia
 * todos os aspectos do sistema
 */
public class Sistema {

    // Enums para definir tipos e status
    public enum StatusTicket {
        ABERTO("Aberto", "#ff6b6b"),
        EM_ANDAMENTO("Em Andamento", "#4ecdc4"),
        RESOLVIDO("Resolvido", "#45b7d1"),
        FECHADO("Fechado", "#96ceb4");

        private final String nome;
        private final String cor;

        StatusTicket(String nome, String cor) {
            this.nome = nome;
            this.cor = cor;
        }

        public String getNome() {
            return nome;
        }

        public String getCor() {
            return cor;
        }
    }

    public enum PrioridadeTicket {
        BAIXA("Baixa", 1, "#96ceb4"),
        MEDIA("Média", 2, "#feca57"),
        ALTA("Alta", 3, "#ff9ff3"),
        CRITICA("Crítica", 4, "#ff6b6b");

        private final String nome;
        private final int nivel;
        private final String cor;

        PrioridadeTicket(String nome, int nivel, String cor) {
            this.nome = nome;
            this.nivel = nivel;
            this.cor = cor;
        }

        public String getNome() {
            return nome;
        }

        public int getNivel() {
            return nivel;
        }

        public String getCor() {
            return cor;
        }
    }

    public enum PerfilUsuario {
        USUARIO("Usuário", 1),
        TECNICO("Técnico", 2),
        ADMIN("Administrador", 3);

        private final String nome;
        private final int nivel;

        PerfilUsuario(String nome, int nivel) {
            this.nome = nome;
            this.nivel = nivel;
        }

        public String getNome() {
            return nome;
        }

        public int getNivel() {
            return nivel;
        }
    }

    public enum TipoComentario {
        COMENTARIO("Comentário"),
        RESOLUCAO("Resolução"),
        INTERNO("Interno");

        private final String nome;

        TipoComentario(String nome) {
            this.nome = nome;
        }

        public String getNome() {
            return nome;
        }
    }

    // Classes internas para modelar os dados
    public static class Ticket {

        private String id;
        private String titulo;
        private String descricao;
        private StatusTicket status;
        private PrioridadeTicket prioridade;
        private String categoria;
        private String solicitante;
        private String responsavel;
        private LocalDateTime dataCriacao;
        private LocalDateTime dataAtualizacao;
        private LocalDateTime dataResolucao;
        private List<String> anexos;
        private List<String> tags;
        private List<Comentario> comentarios;

        public Ticket(String titulo, String descricao, String categoria, String solicitante) {
            this.id = gerarId();
            this.titulo = titulo;
            this.descricao = descricao;
            this.categoria = categoria;
            this.solicitante = solicitante;
            this.status = StatusTicket.ABERTO;
            this.prioridade = PrioridadeTicket.MEDIA;
            this.dataCriacao = LocalDateTime.now();
            this.dataAtualizacao = LocalDateTime.now();
            this.anexos = new ArrayList<>();
            this.tags = new ArrayList<>();
            this.comentarios = new ArrayList<>();
        }

        private String gerarId() {
            return "TK" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        }

        // Getters e Setters
        public String getId() {
            return id;
        }

        public String getTitulo() {
            return titulo;
        }

        public void setTitulo(String titulo) {
            this.titulo = titulo;
            this.dataAtualizacao = LocalDateTime.now();
        }

        public String getDescricao() {
            return descricao;
        }

        public void setDescricao(String descricao) {
            this.descricao = descricao;
            this.dataAtualizacao = LocalDateTime.now();
        }

        public StatusTicket getStatus() {
            return status;
        }

        public void setStatus(StatusTicket status) {
            this.status = status;
            this.dataAtualizacao = LocalDateTime.now();
            if (status == StatusTicket.RESOLVIDO || status == StatusTicket.FECHADO) {
                this.dataResolucao = LocalDateTime.now();
            }
        }

        public PrioridadeTicket getPrioridade() {
            return prioridade;
        }

        public void setPrioridade(PrioridadeTicket prioridade) {
            this.prioridade = prioridade;
            this.dataAtualizacao = LocalDateTime.now();
        }

        public String getCategoria() {
            return categoria;
        }

        public void setCategoria(String categoria) {
            this.categoria = categoria;
            this.dataAtualizacao = LocalDateTime.now();
        }

        public String getSolicitante() {
            return solicitante;
        }

        public String getResponsavel() {
            return responsavel;
        }

        public void setResponsavel(String responsavel) {
            this.responsavel = responsavel;
            this.dataAtualizacao = LocalDateTime.now();
        }

        public LocalDateTime getDataCriacao() {
            return dataCriacao;
        }

        public LocalDateTime getDataAtualizacao() {
            return dataAtualizacao;
        }

        public LocalDateTime getDataResolucao() {
            return dataResolucao;
        }

        public List<String> getAnexos() {
            return anexos;
        }

        public void adicionarAnexo(String anexo) {
            this.anexos.add(anexo);
            this.dataAtualizacao = LocalDateTime.now();
        }

        public List<String> getTags() {
            return tags;
        }

        public void adicionarTag(String tag) {
            if (!this.tags.contains(tag)) {
                this.tags.add(tag);
                this.dataAtualizacao = LocalDateTime.now();
            }
        }

        public List<Comentario> getComentarios() {
            return comentarios;
        }

        public void adicionarComentario(Comentario comentario) {
            this.comentarios.add(comentario);
            this.dataAtualizacao = LocalDateTime.now();
        }

        public String getDataCriacaoFormatada() {
            return dataCriacao.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
        }

        public String getDataAtualizacaoFormatada() {
            return dataAtualizacao.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
        }

        public long getTempoAberto() {
            LocalDateTime fim = (dataResolucao != null) ? dataResolucao : LocalDateTime.now();
            return java.time.Duration.between(dataCriacao, fim).toHours();
        }
    }

    public static class Usuario {

        private String id;
        private String nome;
        private String email;
        private PerfilUsuario perfil;
        private String departamento;
        private boolean ativo;
        private LocalDateTime dataCriacao;

        public Usuario(String nome, String email, PerfilUsuario perfil, String departamento) {
            this.id = gerarId();
            this.nome = nome;
            this.email = email;
            this.perfil = perfil;
            this.departamento = departamento;
            this.ativo = true;
            this.dataCriacao = LocalDateTime.now();
        }

        private String gerarId() {
            return "USR" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        }

        // Getters e Setters
        public String getId() {
            return id;
        }

        public String getNome() {
            return nome;
        }

        public void setNome(String nome) {
            this.nome = nome;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public PerfilUsuario getPerfil() {
            return perfil;
        }

        public void setPerfil(PerfilUsuario perfil) {
            this.perfil = perfil;
        }

        public String getDepartamento() {
            return departamento;
        }

        public void setDepartamento(String departamento) {
            this.departamento = departamento;
        }

        public boolean isAtivo() {
            return ativo;
        }

        public void setAtivo(boolean ativo) {
            this.ativo = ativo;
        }

        public LocalDateTime getDataCriacao() {
            return dataCriacao;
        }

        public boolean podeEditarTicket(Ticket ticket) {
            return perfil == PerfilUsuario.ADMIN
                    || perfil == PerfilUsuario.TECNICO
                    || ticket.getSolicitante().equals(this.id);
        }

        public boolean podeAssumirTicket() {
            return perfil == PerfilUsuario.ADMIN || perfil == PerfilUsuario.TECNICO;
        }
    }

    public static class Comentario {

        private String id;
        private String ticketId;
        private String usuarioId;
        private String conteudo;
        private TipoComentario tipo;
        private LocalDateTime data;

        public Comentario(String ticketId, String usuarioId, String conteudo, TipoComentario tipo) {
            this.id = gerarId();
            this.ticketId = ticketId;
            this.usuarioId = usuarioId;
            this.conteudo = conteudo;
            this.tipo = tipo;
            this.data = LocalDateTime.now();
        }

        private String gerarId() {
            return "COM" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        }

        // Getters
        public String getId() {
            return id;
        }

        public String getTicketId() {
            return ticketId;
        }

        public String getUsuarioId() {
            return usuarioId;
        }

        public String getConteudo() {
            return conteudo;
        }

        public TipoComentario getTipo() {
            return tipo;
        }

        public LocalDateTime getData() {
            return data;
        }

        public String getDataFormatada() {
            return data.format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
        }
    }

    public static class Categoria {

        private String id;
        private String nome;
        private String descricao;
        private String cor;
        private boolean ativa;

        public Categoria(String nome, String descricao, String cor) {
            this.id = gerarId();
            this.nome = nome;
            this.descricao = descricao;
            this.cor = cor;
            this.ativa = true;
        }

        private String gerarId() {
            return "CAT" + System.currentTimeMillis() + (int) (Math.random() * 1000);
        }

        // Getters e Setters
        public String getId() {
            return id;
        }

        public String getNome() {
            return nome;
        }

        public void setNome(String nome) {
            this.nome = nome;
        }

        public String getDescricao() {
            return descricao;
        }

        public void setDescricao(String descricao) {
            this.descricao = descricao;
        }

        public String getCor() {
            return cor;
        }

        public void setCor(String cor) {
            this.cor = cor;
        }

        public boolean isAtiva() {
            return ativa;
        }

        public void setAtiva(boolean ativa) {
            this.ativa = ativa;
        }
    }

    // Atributos principais do sistema
    private List<Ticket> tickets;
    private List<Usuario> usuarios;
    private List<Categoria> categorias;
    private Usuario usuarioLogado;

    // Construtor
    public Sistema() {
        this.tickets = new ArrayList<>();
        this.usuarios = new ArrayList<>();
        this.categorias = new ArrayList<>();
        inicializarDadosBasicos();
    }

    private void inicializarDadosBasicos() {
        // Criar usuário administrador padrão
        Usuario admin = new Usuario("Administrador", "admin@sistema.com", PerfilUsuario.ADMIN, "TI");
        usuarios.add(admin);

        // Criar usuário técnico padrão
        Usuario tecnico = new Usuario("Técnico Suporte", "tecnico@sistema.com", PerfilUsuario.TECNICO, "Suporte");
        usuarios.add(tecnico);

        // Criar usuário comum padrão
        Usuario usuario = new Usuario("Usuário Teste", "usuario@sistema.com", PerfilUsuario.USUARIO, "Geral");
        usuarios.add(usuario);

        // Criar categorias padrão
        categorias.add(new Categoria("Hardware", "Problemas relacionados a equipamentos", "#ff6b6b"));
        categorias.add(new Categoria("Software", "Problemas relacionados a programas", "#4ecdc4"));
        categorias.add(new Categoria("Rede", "Problemas de conectividade", "#45b7d1"));
        categorias.add(new Categoria("Acesso", "Problemas de login e permissões", "#feca57"));
        categorias.add(new Categoria("Outros", "Outros tipos de problemas", "#96ceb4"));

        // Definir usuário logado padrão
        this.usuarioLogado = admin;
    }

    // Métodos principais do sistema
    public String criarTicket(String titulo, String descricao, String categoriaId) {
        if (usuarioLogado == null) {
            return "Erro: Usuário não autenticado";
        }

        if (titulo == null || titulo.trim().isEmpty()) {
            return "Erro: Título é obrigatório";
        }

        if (descricao == null || descricao.trim().isEmpty()) {
            return "Erro: Descrição é obrigatória";
        }

        Categoria categoria = buscarCategoriaPorId(categoriaId);
        if (categoria == null) {
            return "Erro: Categoria não encontrada";
        }

        Ticket novoTicket = new Ticket(titulo, descricao, categoria.getNome(), usuarioLogado.getId());
        tickets.add(novoTicket);

        return "Ticket criado com sucesso! ID: " + novoTicket.getId();
    }

    public List<Ticket> listarTickets() {
        if (usuarioLogado == null) {
            return new ArrayList<>();
        }

        if (usuarioLogado.getPerfil() == PerfilUsuario.ADMIN
                || usuarioLogado.getPerfil() == PerfilUsuario.TECNICO) {
            return new ArrayList<>(tickets);
        } else {
            return tickets.stream()
                    .filter(t -> t.getSolicitante().equals(usuarioLogado.getId()))
                    .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
        }
    }

    public Ticket buscarTicketPorId(String id) {
        return tickets.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    public String atualizarStatusTicket(String ticketId, StatusTicket novoStatus) {
        if (usuarioLogado == null) {
            return "Erro: Usuário não autenticado";
        }

        Ticket ticket = buscarTicketPorId(ticketId);
        if (ticket == null) {
            return "Erro: Ticket não encontrado";
        }

        if (!usuarioLogado.podeEditarTicket(ticket)) {
            return "Erro: Sem permissão para editar este ticket";
        }

        ticket.setStatus(novoStatus);
        return "Status atualizado com sucesso";
    }

    public String atribuirResponsavel(String ticketId, String responsavelId) {
        if (usuarioLogado == null || !usuarioLogado.podeAssumirTicket()) {
            return "Erro: Sem permissão para atribuir responsável";
        }

        Ticket ticket = buscarTicketPorId(ticketId);
        if (ticket == null) {
            return "Erro: Ticket não encontrado";
        }

        Usuario responsavel = buscarUsuarioPorId(responsavelId);
        if (responsavel == null || !responsavel.podeAssumirTicket()) {
            return "Erro: Responsável inválido";
        }

        ticket.setResponsavel(responsavelId);
        if (ticket.getStatus() == StatusTicket.ABERTO) {
            ticket.setStatus(StatusTicket.EM_ANDAMENTO);
        }

        return "Responsável atribuído com sucesso";
    }

    public String adicionarComentario(String ticketId, String conteudo, TipoComentario tipo) {
        if (usuarioLogado == null) {
            return "Erro: Usuário não autenticado";
        }

        Ticket ticket = buscarTicketPorId(ticketId);
        if (ticket == null) {
            return "Erro: Ticket não encontrado";
        }

        if (!usuarioLogado.podeEditarTicket(ticket)) {
            return "Erro: Sem permissão para comentar neste ticket";
        }

        Comentario comentario = new Comentario(ticketId, usuarioLogado.getId(), conteudo, tipo);
        ticket.adicionarComentario(comentario);

        return "Comentário adicionado com sucesso";
    }

    // Métodos de busca e filtros
    public List<Ticket> buscarTickets(String termo) {
        List<Ticket> ticketsDisponiveis = listarTickets();

        if (termo == null || termo.trim().isEmpty()) {
            return ticketsDisponiveis;
        }

        String termoBusca = termo.toLowerCase();
        return ticketsDisponiveis.stream()
                .filter(t -> t.getTitulo().toLowerCase().contains(termoBusca)
                || t.getDescricao().toLowerCase().contains(termoBusca)
                || t.getId().toLowerCase().contains(termoBusca))
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }

    public List<Ticket> filtrarTicketsPorStatus(StatusTicket status) {
        return listarTickets().stream()
                .filter(t -> t.getStatus() == status)
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }

    public List<Ticket> filtrarTicketsPorPrioridade(PrioridadeTicket prioridade) {
        return listarTickets().stream()
                .filter(t -> t.getPrioridade() == prioridade)
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);
    }

    // Métodos auxiliares
    private Usuario buscarUsuarioPorId(String id) {
        return usuarios.stream()
                .filter(u -> u.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    private Categoria buscarCategoriaPorId(String id) {
        return categorias.stream()
                .filter(c -> c.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    // Getters para acesso aos dados
    public List<Usuario> getUsuarios() {
        return new ArrayList<>(usuarios);
    }

    public List<Categoria> getCategorias() {
        return new ArrayList<>(categorias);
    }

    public Usuario getUsuarioLogado() {
        return usuarioLogado;
    }

    public void setUsuarioLogado(Usuario usuario) {
        this.usuarioLogado = usuario;
    }

    // Estatísticas do sistema
    public Map<String, Integer> getEstatisticasStatus() {
        Map<String, Integer> stats = new HashMap<>();
        for (StatusTicket status : StatusTicket.values()) {
            long count = tickets.stream().filter(t -> t.getStatus() == status).count();
            stats.put(status.getNome(), (int) count);
        }
        return stats;
    }

    public Map<String, Integer> getEstatisticasPrioridade() {
        Map<String, Integer> stats = new HashMap<>();
        for (PrioridadeTicket prioridade : PrioridadeTicket.values()) {
            long count = tickets.stream().filter(t -> t.getPrioridade() == prioridade).count();
            stats.put(prioridade.getNome(), (int) count);
        }
        return stats;
    }

    public int getTotalTickets() {
        return tickets.size();
    }

    public int getTicketsAbertos() {
        return (int) tickets.stream().filter(t -> t.getStatus() != StatusTicket.FECHADO).count();
    }

    public double getTempoMedioResolucao() {
        List<Ticket> ticketsResolvidos = tickets.stream()
                .filter(t -> t.getDataResolucao() != null)
                .collect(ArrayList::new, ArrayList::add, ArrayList::addAll);

        if (ticketsResolvidos.isEmpty()) {
            return 0.0;
        }

        return ticketsResolvidos.stream()
                .mapToLong(Ticket::getTempoAberto)
                .average()
                .orElse(0.0);
    }
}
