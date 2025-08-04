/**
 * Gerenciador de Tickets
 * Responsável por todas as funcionalidades relacionadas aos tickets
 */

class TicketsManager {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.currentFilters = {
            status: '',
            prioridade: '',
            categoria: '',
            busca: ''
        };
        this.sortField = 'dataCriacao';
        this.sortDirection = 'desc';
    }

    init() {
        this.configurarEventos();
        this.carregarTickets();
        this.configurarFiltros();
    }

    initNovoTicket() {
        this.configurarFormularioNovoTicket();
        this.limparFormulario();
    }

    configurarEventos() {
        // Botão novo ticket
        const btnNovoTicket = DOMUtils.$('#btn-novo-ticket');
        if (btnNovoTicket) {
            btnNovoTicket.addEventListener('click', () => {
                window.sistema.mostrarSecao('novo-ticket');
            });
        }

        // Botão refresh
        const btnRefresh = DOMUtils.$('#btn-refresh-tickets');
        if (btnRefresh) {
            btnRefresh.addEventListener('click', () => {
                this.carregarTickets();
                Toast.info('Lista de tickets atualizada');
            });
        }

        // Eventos de filtros
        const filterStatus = DOMUtils.$('#filter-status');
        const filterPrioridade = DOMUtils.$('#filter-prioridade');
        const filterCategoria = DOMUtils.$('#filter-categoria');
        const searchInput = DOMUtils.$('#search-tickets');
        const btnSearch = DOMUtils.$('#btn-search');

        if (filterStatus) {
            filterStatus.addEventListener('change', () => this.aplicarFiltros());
        }
        if (filterPrioridade) {
            filterPrioridade.addEventListener('change', () => this.aplicarFiltros());
        }
        if (filterCategoria) {
            filterCategoria.addEventListener('change', () => this.aplicarFiltros());
        }
        if (searchInput) {
            searchInput.addEventListener('input', () => this.aplicarFiltros());
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.aplicarFiltros();
                }
            });
        }
        if (btnSearch) {
            btnSearch.addEventListener('click', () => this.aplicarFiltros());
        }
    }

    configurarFormularioNovoTicket() {
        const form = DOMUtils.$('#form-novo-ticket');
        const btnCancelar = DOMUtils.$('#btn-cancelar-ticket');

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.criarTicket();
            });
        }

        if (btnCancelar) {
            btnCancelar.addEventListener('click', () => {
                if (confirm('Deseja cancelar a criação do ticket? Os dados serão perdidos.')) {
                    window.sistema.mostrarSecao('tickets');
                }
            });
        }

        // Validação em tempo real
        const campos = ['#ticket-titulo', '#ticket-descricao', '#ticket-categoria'];
        campos.forEach(campo => {
            const elemento = DOMUtils.$(campo);
            if (elemento) {
                elemento.addEventListener('blur', () => this.validarCampo(elemento));
                elemento.addEventListener('input', () => this.removerErro(elemento));
            }
        });
    }

    configurarFiltros() {
        // Carregar categorias no filtro
        const filterCategoria = DOMUtils.$('#filter-categoria');
        if (filterCategoria && AppState.categorias) {
            // Limpar opções existentes (exceto "Todas")
            while (filterCategoria.children.length > 1) {
                filterCategoria.removeChild(filterCategoria.lastChild);
            }

            AppState.categorias.forEach(categoria => {
                if (categoria.ativa) {
                    const option = document.createElement('option');
                    option.value = categoria.nome;
                    option.textContent = categoria.nome;
                    filterCategoria.appendChild(option);
                }
            });
        }
    }

    carregarTickets() {
        const tickets = AppState.tickets || [];
        this.renderizarTickets(tickets);
        this.atualizarEstatisticas(tickets);
    }

    aplicarFiltros() {
        // Obter valores dos filtros
        this.currentFilters = {
            status: DOMUtils.$('#filter-status')?.value || '',
            prioridade: DOMUtils.$('#filter-prioridade')?.value || '',
            categoria: DOMUtils.$('#filter-categoria')?.value || '',
            busca: DOMUtils.$('#search-tickets')?.value || ''
        };

        // Aplicar filtros
        let ticketsFiltrados = FilterUtils.aplicarFiltros(AppState.tickets, this.currentFilters);
        
        // Aplicar ordenação
        ticketsFiltrados = FilterUtils.ordenarDados(ticketsFiltrados, this.sortField, this.sortDirection);

        // Resetar página atual
        this.currentPage = 1;

        // Renderizar resultados
        this.renderizarTickets(ticketsFiltrados);
    }

    renderizarTickets(tickets) {
        const tbody = DOMUtils.$('#tickets-tbody');
        if (!tbody) return;

        // Calcular paginação
        const totalItens = tickets.length;
        const paginacao = PaginationUtils.calcularPaginacao(totalItens, this.itemsPerPage, this.currentPage);
        
        // Obter tickets da página atual
        const ticketsPagina = tickets.slice(paginacao.inicio, paginacao.fim);

        // Limpar tabela
        tbody.innerHTML = '';

        if (ticketsPagina.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center">
                        <div class="empty-state">
                            <i class="fas fa-inbox"></i>
                            <h3>Nenhum ticket encontrado</h3>
                            <p>Não há tickets que correspondam aos filtros aplicados.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        // Renderizar tickets
        ticketsPagina.forEach(ticket => {
            const row = this.criarLinhaTicket(ticket);
            tbody.appendChild(row);
        });

        // Atualizar paginação
        this.renderizarPaginacao(paginacao);
    }

    criarLinhaTicket(ticket) {
        const row = document.createElement('tr');
        row.className = 'ticket-row';
        row.setAttribute('data-ticket-id', ticket.id);

        const solicitante = AppState.usuarios.find(u => u.id === ticket.solicitante);
        const responsavel = ticket.responsavel ? AppState.usuarios.find(u => u.id === ticket.responsavel) : null;

        row.innerHTML = `
            <td>
                <span class="ticket-id-link" data-ticket-id="${ticket.id}">${ticket.id}</span>
            </td>
            <td>
                <div class="ticket-title-cell">
                    <strong>${StringUtils.truncar(ticket.titulo, 40)}</strong>
                    ${ticket.tags && ticket.tags.length > 0 ? 
                        `<div class="ticket-tags">
                            ${ticket.tags.slice(0, 2).map(tag => `<span class="tag">${tag}</span>`).join('')}
                            ${ticket.tags.length > 2 ? `<span class="tag-more">+${ticket.tags.length - 2}</span>` : ''}
                        </div>` : ''
                    }
                </div>
            </td>
            <td>${StatusUtils.criarBadgeStatus(ticket.status)}</td>
            <td>${StatusUtils.criarBadgePrioridade(ticket.prioridade)}</td>
            <td>
                <span class="categoria-badge" style="background-color: ${this.obterCorCategoria(ticket.categoria)}20; color: ${this.obterCorCategoria(ticket.categoria)}">
                    ${ticket.categoria}
                </span>
            </td>
            <td>${solicitante ? solicitante.nome : 'N/A'}</td>
            <td>${responsavel ? responsavel.nome : '-'}</td>
            <td>
                <div class="date-cell">
                    <span class="date-main">${DateUtils.formatarData(ticket.dataCriacao)}</span>
                    <small class="date-relative">${DateUtils.formatarDataRelativa(ticket.dataCriacao)}</small>
                </div>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-primary" onclick="window.TicketsManager.visualizarTicket('${ticket.id}')" title="Visualizar">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="window.TicketsManager.editarTicket('${ticket.id}')" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    ${this.podeExcluirTicket(ticket) ? 
                        `<button class="btn btn-sm btn-danger" onclick="window.TicketsManager.excluirTicket('${ticket.id}')" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>` : ''
                    }
                </div>
            </td>
        `;

        // Adicionar evento de clique na linha
        row.addEventListener('click', (e) => {
            if (!e.target.closest('.action-buttons') && !e.target.closest('.ticket-id-link')) {
                this.visualizarTicket(ticket.id);
            }
        });

        // Adicionar evento de clique no ID
        const idLink = row.querySelector('.ticket-id-link');
        if (idLink) {
            idLink.addEventListener('click', (e) => {
                e.stopPropagation();
                this.visualizarTicket(ticket.id);
            });
        }

        return row;
    }

    renderizarPaginacao(paginacao) {
        const container = DOMUtils.$('#pagination');
        if (!container) return;

        container.innerHTML = '';

        if (paginacao.totalPaginas <= 1) return;

        const paginationElement = PaginationUtils.criarControlesPaginacao(
            paginacao,
            (novaPagina) => {
                this.currentPage = novaPagina;
                this.aplicarFiltros();
            }
        );

        container.appendChild(paginationElement);
    }

    criarTicket() {
        const form = DOMUtils.$('#form-novo-ticket');
        if (!form) return;

        // Validar formulário
        if (!this.validarFormulario()) {
            Toast.error('Por favor, corrija os erros no formulário');
            return;
        }

        // Coletar dados do formulário
        const dadosTicket = {
            titulo: DOMUtils.$('#ticket-titulo').value.trim(),
            descricao: DOMUtils.$('#ticket-descricao').value.trim(),
            categoria: this.obterNomeCategoria(DOMUtils.$('#ticket-categoria').value),
            prioridade: DOMUtils.$('#ticket-prioridade').value,
            tags: this.processarTags(DOMUtils.$('#ticket-tags').value)
        };

        try {
            // Criar ticket
            const novoTicket = window.sistema.adicionarTicket(dadosTicket);
            
            Toast.success(`Ticket ${novoTicket.id} criado com sucesso!`);
            
            // Limpar formulário
            this.limparFormulario();
            
            // Voltar para lista de tickets
            window.sistema.mostrarSecao('tickets');
            
            // Atualizar lista
            this.carregarTickets();
            
        } catch (error) {
            console.error('Erro ao criar ticket:', error);
            Toast.error('Erro ao criar ticket. Tente novamente.');
        }
    }

    validarFormulario() {
        let valido = true;
        
        const campos = [
            { id: '#ticket-titulo', nome: 'Título', obrigatorio: true, minimo: 5 },
            { id: '#ticket-descricao', nome: 'Descrição', obrigatorio: true, minimo: 10 },
            { id: '#ticket-categoria', nome: 'Categoria', obrigatorio: true }
        ];

        campos.forEach(campo => {
            const elemento = DOMUtils.$(campo.id);
            if (!this.validarCampo(elemento, campo)) {
                valido = false;
            }
        });

        return valido;
    }

    validarCampo(elemento, config = null) {
        if (!elemento) return true;

        const valor = elemento.value.trim();
        let erro = '';

        // Configuração padrão baseada no ID
        if (!config) {
            const id = elemento.id;
            if (id === 'ticket-titulo') {
                config = { nome: 'Título', obrigatorio: true, minimo: 5 };
            } else if (id === 'ticket-descricao') {
                config = { nome: 'Descrição', obrigatorio: true, minimo: 10 };
            } else if (id === 'ticket-categoria') {
                config = { nome: 'Categoria', obrigatorio: true };
            }
        }

        if (!config) return true;

        // Validar campo obrigatório
        if (config.obrigatorio && !valor) {
            erro = `${config.nome} é obrigatório`;
        }
        // Validar tamanho mínimo
        else if (config.minimo && valor.length < config.minimo) {
            erro = `${config.nome} deve ter pelo menos ${config.minimo} caracteres`;
        }
        // Validar tamanho máximo
        else if (config.maximo && valor.length > config.maximo) {
            erro = `${config.nome} deve ter no máximo ${config.maximo} caracteres`;
        }

        if (erro) {
            this.mostrarErro(elemento, erro);
            return false;
        } else {
            this.removerErro(elemento);
            return true;
        }
    }

    mostrarErro(elemento, mensagem) {
        this.removerErro(elemento);
        
        elemento.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = mensagem;
        
        elemento.parentNode.appendChild(errorDiv);
    }

    removerErro(elemento) {
        elemento.classList.remove('error');
        
        const errorDiv = elemento.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    processarTags(tagsString) {
        if (!tagsString) return [];
        
        return tagsString
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0)
            .slice(0, 5); // Máximo 5 tags
    }

    obterNomeCategoria(categoriaId) {
        const categoria = AppState.categorias.find(c => c.id === categoriaId);
        return categoria ? categoria.nome : 'Outros';
    }

    obterCorCategoria(nomeCategoria) {
        const categoria = AppState.categorias.find(c => c.nome === nomeCategoria);
        return categoria ? categoria.cor : '#6c757d';
    }

    limparFormulario() {
        const form = DOMUtils.$('#form-novo-ticket');
        if (form) {
            form.reset();
            
            // Remover erros
            const campos = form.querySelectorAll('.form-input, .form-select, .form-textarea');
            campos.forEach(campo => this.removerErro(campo));
        }
    }

    visualizarTicket(ticketId) {
        const ticket = AppState.tickets.find(t => t.id === ticketId);
        if (!ticket) {
            Toast.error('Ticket não encontrado');
            return;
        }

        this.mostrarDetalhesTicket(ticket);
    }

    mostrarDetalhesTicket(ticket) {
        const modal = DOMUtils.$('#ticket-modal');
        const modalTitulo = DOMUtils.$('#modal-ticket-titulo');
        const modalContent = DOMUtils.$('#modal-ticket-content');

        if (!modal || !modalTitulo || !modalContent) return;

        modalTitulo.textContent = `Ticket ${ticket.id} - ${ticket.titulo}`;
        modalContent.innerHTML = this.criarConteudoDetalhesTicket(ticket);

        DOMUtils.addClass(modal, 'active');

        // Configurar eventos específicos do modal
        this.configurarEventosModal(ticket);
    }

    criarConteudoDetalhesTicket(ticket) {
        const solicitante = AppState.usuarios.find(u => u.id === ticket.solicitante);
        const responsavel = ticket.responsavel ? AppState.usuarios.find(u => u.id === ticket.responsavel) : null;

        return `
            <div class="ticket-details">
                <div class="ticket-header-details">
                    <div class="ticket-meta-grid">
                        <div class="meta-item">
                            <label>Status:</label>
                            <div>${StatusUtils.criarBadgeStatus(ticket.status)}</div>
                        </div>
                        <div class="meta-item">
                            <label>Prioridade:</label>
                            <div>${StatusUtils.criarBadgePrioridade(ticket.prioridade)}</div>
                        </div>
                        <div class="meta-item">
                            <label>Categoria:</label>
                            <div>
                                <span class="categoria-badge" style="background-color: ${this.obterCorCategoria(ticket.categoria)}20; color: ${this.obterCorCategoria(ticket.categoria)}">
                                    ${ticket.categoria}
                                </span>
                            </div>
                        </div>
                        <div class="meta-item">
                            <label>Solicitante:</label>
                            <div>${solicitante ? solicitante.nome : 'N/A'}</div>
                        </div>
                        <div class="meta-item">
                            <label>Responsável:</label>
                            <div>${responsavel ? responsavel.nome : 'Não atribuído'}</div>
                        </div>
                        <div class="meta-item">
                            <label>Criado em:</label>
                            <div>${DateUtils.formatarData(ticket.dataCriacao)}</div>
                        </div>
                    </div>
                </div>

                <div class="ticket-description">
                    <h4>Descrição</h4>
                    <div class="description-content">${ticket.descricao.replace(/\n/g, '<br>')}</div>
                </div>

                ${ticket.tags && ticket.tags.length > 0 ? `
                    <div class="ticket-tags-section">
                        <h4>Tags</h4>
                        <div class="tags-list">
                            ${ticket.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}

                ${ticket.anexos && ticket.anexos.length > 0 ? `
                    <div class="ticket-attachments">
                        <h4>Anexos</h4>
                        <div class="attachments-list">
                            ${ticket.anexos.map(anexo => `
                                <div class="attachment-item">
                                    <i class="fas fa-paperclip"></i>
                                    <span>${anexo}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="ticket-actions-modal">
                    ${this.criarBotoesAcaoModal(ticket)}
                </div>

                ${ticket.comentarios && ticket.comentarios.length > 0 ? `
                    <div class="ticket-comments">
                        <h4>Comentários</h4>
                        <div class="comments-list">
                            ${ticket.comentarios.map(comentario => this.criarComentarioHTML(comentario)).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="add-comment-section">
                    <h4>Adicionar Comentário</h4>
                    <textarea id="novo-comentario" class="form-textarea" rows="3" placeholder="Digite seu comentário..."></textarea>
                    <div class="comment-actions">
                        <button class="btn btn-primary" onclick="window.TicketsManager.adicionarComentario('${ticket.id}')">
                            <i class="fas fa-comment"></i> Adicionar Comentário
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    criarBotoesAcaoModal(ticket) {
        const acoes = [];

        // Botões baseados no status atual
        if (ticket.status === 'ABERTO') {
            acoes.push(`
                <button class="btn btn-success" onclick="window.TicketsManager.assumirTicket('${ticket.id}')">
                    <i class="fas fa-user-check"></i> Assumir Ticket
                </button>
            `);
        }

        if (ticket.status === 'EM_ANDAMENTO') {
            acoes.push(`
                <button class="btn btn-info" onclick="window.TicketsManager.resolverTicket('${ticket.id}')">
                    <i class="fas fa-check"></i> Marcar como Resolvido
                </button>
            `);
        }

        if (ticket.status === 'RESOLVIDO') {
            acoes.push(`
                <button class="btn btn-success" onclick="window.TicketsManager.fecharTicket('${ticket.id}')">
                    <i class="fas fa-check-double"></i> Fechar Ticket
                </button>
                <button class="btn btn-warning" onclick="window.TicketsManager.reabrirTicket('${ticket.id}')">
                    <i class="fas fa-undo"></i> Reabrir
                </button>
            `);
        }

        // Botão de editar (sempre disponível para admin/técnico)
        if (this.podeEditarTicket(ticket)) {
            acoes.push(`
                <button class="btn btn-secondary" onclick="window.TicketsManager.editarTicket('${ticket.id}')">
                    <i class="fas fa-edit"></i> Editar
                </button>
            `);
        }

        return acoes.join('');
    }

    criarComentarioHTML(comentario) {
        const usuario = AppState.usuarios.find(u => u.id === comentario.usuarioId);
        const tipoClass = comentario.tipo === 'INTERNO' ? 'comment-internal' : 
                         comentario.tipo === 'RESOLUCAO' ? 'comment-resolution' : 'comment-normal';

        return `
            <div class="comment-item ${tipoClass}">
                <div class="comment-header">
                    <div class="comment-author">
                        <i class="fas fa-user-circle"></i>
                        <strong>${usuario ? usuario.nome : 'Usuário'}</strong>
                        ${comentario.tipo !== 'COMENTARIO' ? `<span class="comment-type">${comentario.tipo}</span>` : ''}
                    </div>
                    <div class="comment-date">${DateUtils.formatarData(comentario.data)}</div>
                </div>
                <div class="comment-content">${comentario.conteudo.replace(/\n/g, '<br>')}</div>
            </div>
        `;
    }

    configurarEventosModal(ticket) {
        // Eventos já configurados no main.js para fechar modal
    }

    // Ações dos tickets
    assumirTicket(ticketId) {
        if (!AppState.currentUser) return;

        const updates = {
            status: 'EM_ANDAMENTO',
            responsavel: AppState.currentUser.id
        };

        this.atualizarTicket(ticketId, updates, 'Ticket assumido com sucesso!');
    }

    resolverTicket(ticketId) {
        const updates = {
            status: 'RESOLVIDO',
            dataResolucao: new Date().toISOString()
        };

        this.atualizarTicket(ticketId, updates, 'Ticket marcado como resolvido!');
    }

    fecharTicket(ticketId) {
        const updates = {
            status: 'FECHADO'
        };

        this.atualizarTicket(ticketId, updates, 'Ticket fechado com sucesso!');
    }

    reabrirTicket(ticketId) {
        const updates = {
            status: 'EM_ANDAMENTO',
            dataResolucao: null
        };

        this.atualizarTicket(ticketId, updates, 'Ticket reaberto!');
    }

    atualizarTicket(ticketId, updates, mensagemSucesso) {
        const ticketAtualizado = window.sistema.atualizarTicket(ticketId, updates);
        
        if (ticketAtualizado) {
            Toast.success(mensagemSucesso);
            this.carregarTickets();
            
            // Atualizar modal se estiver aberto
            const modal = DOMUtils.$('#ticket-modal');
            if (modal && modal.classList.contains('active')) {
                this.mostrarDetalhesTicket(ticketAtualizado);
            }
        } else {
            Toast.error('Erro ao atualizar ticket');
        }
    }

    adicionarComentario(ticketId) {
        const textarea = DOMUtils.$('#novo-comentario');
        if (!textarea) return;

        const conteudo = textarea.value.trim();
        if (!conteudo) {
            Toast.warning('Digite um comentário antes de enviar');
            return;
        }

        const comentario = {
            id: 'COM' + Date.now(),
            ticketId: ticketId,
            usuarioId: AppState.currentUser.id,
            conteudo: conteudo,
            tipo: 'COMENTARIO',
            data: new Date().toISOString()
        };

        // Encontrar ticket e adicionar comentário
        const ticket = AppState.tickets.find(t => t.id === ticketId);
        if (ticket) {
            if (!ticket.comentarios) ticket.comentarios = [];
            ticket.comentarios.push(comentario);
            
            window.sistema.atualizarTicket(ticketId, { comentarios: ticket.comentarios });
            
            Toast.success('Comentário adicionado!');
            textarea.value = '';
            
            // Atualizar modal
            this.mostrarDetalhesTicket(ticket);
        }
    }

    editarTicket(ticketId) {
        // Implementar edição de ticket
        Toast.info('Funcionalidade de edição em desenvolvimento');
    }

    excluirTicket(ticketId) {
        if (!confirm('Tem certeza que deseja excluir este ticket? Esta ação não pode ser desfeita.')) {
            return;
        }

        const ticketIndex = AppState.tickets.findIndex(t => t.id === ticketId);
        if (ticketIndex !== -1) {
            AppState.tickets.splice(ticketIndex, 1);
            DataUtils.salvarDados('tickets', AppState.tickets);
            
            Toast.success('Ticket excluído com sucesso!');
            this.carregarTickets();
            
            // Fechar modal se estiver aberto
            this.fecharModal();
        }
    }

    // Métodos de permissão
    podeEditarTicket(ticket) {
        if (!AppState.currentUser) return false;
        
        return AppState.currentUser.perfil === 'ADMIN' || 
               AppState.currentUser.perfil === 'TECNICO' ||
               ticket.solicitante === AppState.currentUser.id;
    }

    podeExcluirTicket(ticket) {
        if (!AppState.currentUser) return false;
        
        return AppState.currentUser.perfil === 'ADMIN' ||
               (ticket.solicitante === AppState.currentUser.id && ticket.status === 'ABERTO');
    }

    fecharModal() {
        const modal = DOMUtils.$('#ticket-modal');
        if (modal) {
            DOMUtils.removeClass(modal, 'active');
        }
    }

    atualizarEstatisticas(tickets) {
        // Atualizar contadores na sidebar se necessário
        window.sistema.atualizarContadores();
    }
}

// Inicializar e exportar
window.TicketsManager = new TicketsManager();