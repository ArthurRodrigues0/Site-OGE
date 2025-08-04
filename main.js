/**
 * JavaScript principal do sistema de tickets
 * Gerencia navegação, inicialização e funcionalidades globais
 */

class SistemaTickets {
    constructor() {
        this.currentSection = 'dashboard';
        this.isInitialized = false;
        this.dados = {
            tickets: [],
            usuarios: [],
            categorias: [],
            configuracoes: {}
        };
    }

    async init() {
        if (this.isInitialized) return;

        try {
            // Carregar dados iniciais
            await this.carregarDadosIniciais();
            
            // Configurar eventos
            this.configurarEventos();
            
            // Configurar navegação
            this.configurarNavegacao();
            
            // Inicializar seções
            this.inicializarSecoes();
            
            // Mostrar seção inicial
            this.mostrarSecao('dashboard');
            
            this.isInitialized = true;
            Toast.success('Sistema carregado com sucesso!');
            
        } catch (error) {
            console.error('Erro ao inicializar sistema:', error);
            Toast.error('Erro ao carregar o sistema');
        }
    }

    async carregarDadosIniciais() {
        try {
            // Usar dados locais em vez de requisições AJAX
            if (window.DADOS_INICIAIS) {
                const dadosIniciais = window.DADOS_INICIAIS.carregarDadosIniciais();
                
                this.dados.tickets = dadosIniciais.tickets || [];
                this.dados.usuarios = dadosIniciais.usuarios || [];
                this.dados.categorias = dadosIniciais.categorias || [];
                this.dados.configuracoes = dadosIniciais.configuracoes || {};
            } else {
                // Fallback para dados vazios se não houver dados iniciais
                this.dados.tickets = [];
                this.dados.usuarios = [];
                this.dados.categorias = [];
                this.dados.configuracoes = {};
            }

            // Atualizar estado global
            AppState.tickets = this.dados.tickets;
            AppState.usuarios = this.dados.usuarios;
            AppState.categorias = this.dados.categorias;

            // Definir usuário atual (simulação)
            AppState.currentUser = this.dados.usuarios.find(u => u.perfil === 'ADMIN') || this.dados.usuarios[0];

            console.log('Dados carregados:', this.dados);
        } catch (error) {
            console.error('Erro ao carregar dados iniciais:', error);
            throw error;
        }
    }

    configurarEventos() {
        // Eventos do header
        const btnNotificacoes = DOMUtils.$('#btn-notificacoes');
        const btnConfiguracoes = DOMUtils.$('#btn-configuracoes');
        const btnLogout = DOMUtils.$('#btn-logout');

        if (btnNotificacoes) {
            btnNotificacoes.addEventListener('click', () => this.mostrarNotificacoes());
        }

        if (btnConfiguracoes) {
            btnConfiguracoes.addEventListener('click', () => this.mostrarSecao('configuracoes'));
        }

        if (btnLogout) {
            btnLogout.addEventListener('click', () => this.logout());
        }

        // Eventos de modal
        const modalClose = DOMUtils.$('#modal-close');
        const ticketModal = DOMUtils.$('#ticket-modal');

        if (modalClose) {
            modalClose.addEventListener('click', () => this.fecharModal());
        }

        if (ticketModal) {
            ticketModal.addEventListener('click', (e) => {
                if (e.target === ticketModal) {
                    this.fecharModal();
                }
            });
        }

        // Eventos de teclado
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.fecharModal();
            }
        });

        // Evento de redimensionamento
        window.addEventListener('resize', () => this.ajustarLayout());
    }

    configurarNavegacao() {
        const navLinks = DOMUtils.$$('.nav-link');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                if (section) {
                    this.mostrarSecao(section);
                }
            });
        });
    }

    inicializarSecoes() {
        // Atualizar informações do usuário
        this.atualizarInfoUsuario();
        
        // Atualizar contadores
        this.atualizarContadores();
        
        // Carregar categorias nos selects
        this.carregarCategoriasSelect();
    }

    mostrarSecao(sectionName) {
        // Remover classe active de todas as seções
        const sections = DOMUtils.$$('.content-section');
        sections.forEach(section => {
            DOMUtils.removeClass(section, 'active');
        });

        // Remover classe active de todos os links de navegação
        const navLinks = DOMUtils.$$('.nav-link');
        navLinks.forEach(link => {
            DOMUtils.removeClass(link, 'active');
        });

        // Mostrar seção selecionada
        const targetSection = DOMUtils.$(`#${sectionName}-section`);
        if (targetSection) {
            DOMUtils.addClass(targetSection, 'active');
        }

        // Ativar link de navegação correspondente
        const activeNavLink = DOMUtils.$(`[data-section="${sectionName}"]`);
        if (activeNavLink) {
            DOMUtils.addClass(activeNavLink, 'active');
        }

        // Atualizar seção atual
        this.currentSection = sectionName;
        AppState.currentSection = sectionName;

        // Executar inicialização específica da seção
        this.inicializarSecaoEspecifica(sectionName);
    }

    inicializarSecaoEspecifica(sectionName) {
        switch (sectionName) {
            case 'dashboard':
                if (window.Dashboard) {
                    window.Dashboard.init();
                }
                break;
            case 'tickets':
                if (window.TicketsManager) {
                    window.TicketsManager.init();
                }
                break;
            case 'novo-ticket':
                if (window.TicketsManager) {
                    window.TicketsManager.initNovoTicket();
                }
                break;
            case 'usuarios':
                if (window.UsuariosManager) {
                    window.UsuariosManager.init();
                }
                break;
        }
    }

    atualizarInfoUsuario() {
        const usuarioNome = DOMUtils.$('#usuario-nome');
        const usuarioPerfil = DOMUtils.$('#usuario-perfil');

        if (AppState.currentUser) {
            if (usuarioNome) {
                usuarioNome.textContent = AppState.currentUser.nome;
            }
            if (usuarioPerfil) {
                usuarioPerfil.textContent = AppState.currentUser.perfil;
            }
        }
    }

    atualizarContadores() {
        const ticketsCount = DOMUtils.$('#tickets-count');
        const notificationCount = DOMUtils.$('#notification-count');

        if (ticketsCount) {
            const ticketsAbertos = this.dados.tickets.filter(t => 
                t.status === 'ABERTO' || t.status === 'EM_ANDAMENTO'
            ).length;
            ticketsCount.textContent = ticketsAbertos;
        }

        if (notificationCount) {
            // Simular notificações
            const notificacoes = this.calcularNotificacoes();
            notificationCount.textContent = notificacoes;
            notificationCount.style.display = notificacoes > 0 ? 'block' : 'none';
        }
    }

    calcularNotificacoes() {
        let count = 0;
        const agora = new Date();
        
        this.dados.tickets.forEach(ticket => {
            const dataTicket = new Date(ticket.dataCriacao);
            const diffHoras = (agora - dataTicket) / (1000 * 60 * 60);
            
            // Tickets críticos abertos há mais de 2 horas
            if (ticket.prioridade === 'CRITICA' && ticket.status === 'ABERTO' && diffHoras > 2) {
                count++;
            }
            
            // Tickets em andamento há mais de 24 horas
            if (ticket.status === 'EM_ANDAMENTO' && diffHoras > 24) {
                count++;
            }
        });
        
        return count;
    }

    carregarCategoriasSelect() {
        const selects = DOMUtils.$$('select[id*="categoria"]');
        
        selects.forEach(select => {
            // Limpar opções existentes (exceto a primeira)
            while (select.children.length > 1) {
                select.removeChild(select.lastChild);
            }
            
            // Adicionar categorias
            this.dados.categorias.forEach(categoria => {
                if (categoria.ativa) {
                    const option = document.createElement('option');
                    option.value = categoria.id;
                    option.textContent = categoria.nome;
                    select.appendChild(option);
                }
            });
        });
    }

    mostrarNotificacoes() {
        const notificacoes = this.gerarNotificacoes();
        
        if (notificacoes.length === 0) {
            Toast.info('Nenhuma notificação pendente');
            return;
        }

        // Criar modal de notificações
        const modal = this.criarModalNotificacoes(notificacoes);
        document.body.appendChild(modal);
        DOMUtils.addClass(modal, 'active');
    }

    gerarNotificacoes() {
        const notificacoes = [];
        const agora = new Date();
        
        this.dados.tickets.forEach(ticket => {
            const dataTicket = new Date(ticket.dataCriacao);
            const diffHoras = (agora - dataTicket) / (1000 * 60 * 60);
            
            if (ticket.prioridade === 'CRITICA' && ticket.status === 'ABERTO' && diffHoras > 2) {
                notificacoes.push({
                    tipo: 'urgente',
                    titulo: 'Ticket Crítico Pendente',
                    mensagem: `Ticket ${ticket.id}: ${StringUtils.truncar(ticket.titulo, 40)}`,
                    data: ticket.dataCriacao,
                    acao: () => this.visualizarTicket(ticket.id)
                });
            }
            
            if (ticket.status === 'EM_ANDAMENTO' && diffHoras > 24) {
                notificacoes.push({
                    tipo: 'atencao',
                    titulo: 'Ticket em Andamento há Muito Tempo',
                    mensagem: `Ticket ${ticket.id}: ${StringUtils.truncar(ticket.titulo, 40)}`,
                    data: ticket.dataCriacao,
                    acao: () => this.visualizarTicket(ticket.id)
                });
            }
        });
        
        return notificacoes.sort((a, b) => new Date(b.data) - new Date(a.data));
    }

    criarModalNotificacoes(notificacoes) {
        const modal = DOMUtils.createElement('div', 'modal');
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3><i class="fas fa-bell"></i> Notificações</h3>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="notifications-list">
                        ${notificacoes.map(notif => `
                            <div class="notification-item ${notif.tipo}" data-action="true">
                                <div class="notification-icon">
                                    <i class="fas ${notif.tipo === 'urgente' ? 'fa-exclamation-triangle' : 'fa-clock'}"></i>
                                </div>
                                <div class="notification-content">
                                    <h4>${notif.titulo}</h4>
                                    <p>${notif.mensagem}</p>
                                    <small>${DateUtils.formatarDataRelativa(notif.data)}</small>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        // Adicionar eventos
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => {
            DOMUtils.removeClass(modal, 'active');
            setTimeout(() => document.body.removeChild(modal), 300);
        });

        const notificationItems = modal.querySelectorAll('.notification-item[data-action="true"]');
        notificationItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                notificacoes[index].acao();
                closeBtn.click();
            });
        });

        return modal;
    }

    visualizarTicket(ticketId) {
        const ticket = this.dados.tickets.find(t => t.id === ticketId);
        if (ticket && window.TicketsManager) {
            window.TicketsManager.mostrarDetalhesTicket(ticket);
        }
    }

    fecharModal() {
        const modals = DOMUtils.$$('.modal.active');
        modals.forEach(modal => {
            DOMUtils.removeClass(modal, 'active');
        });
    }

    ajustarLayout() {
        // Ajustes responsivos se necessário
        const sidebar = DOMUtils.$('.sidebar');
        const mainContent = DOMUtils.$('.main-content');
        
        if (window.innerWidth <= 768) {
            // Layout mobile
            if (sidebar) {
                DOMUtils.removeClass(sidebar, 'active');
            }
        }
    }

    logout() {
        if (confirm('Tem certeza que deseja sair do sistema?')) {
            // Limpar dados da sessão
            AppState.currentUser = null;
            localStorage.clear();
            
            // Redirecionar ou recarregar
            Toast.info('Logout realizado com sucesso');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        }
    }

    // Métodos utilitários para outras partes do sistema
    obterTicketPorId(id) {
        return this.dados.tickets.find(t => t.id === id);
    }

    obterUsuarioPorId(id) {
        return this.dados.usuarios.find(u => u.id === id);
    }

    obterCategoriaPorId(id) {
        return this.dados.categorias.find(c => c.id === id);
    }

    adicionarTicket(ticket) {
        // Gerar ID único
        ticket.id = 'TK' + Date.now() + Math.floor(Math.random() * 1000);
        ticket.dataCriacao = new Date().toISOString();
        ticket.dataAtualizacao = new Date().toISOString();
        ticket.status = ticket.status || 'ABERTO';
        ticket.solicitante = AppState.currentUser.id;
        ticket.comentarios = [];
        ticket.anexos = [];
        ticket.tags = ticket.tags || [];

        this.dados.tickets.unshift(ticket);
        AppState.tickets = this.dados.tickets;
        
        // Salvar dados
        DataUtils.salvarDados('tickets', this.dados.tickets);
        
        // Atualizar contadores
        this.atualizarContadores();
        
        return ticket;
    }

    atualizarTicket(ticketId, updates) {
        const ticketIndex = this.dados.tickets.findIndex(t => t.id === ticketId);
        if (ticketIndex !== -1) {
            this.dados.tickets[ticketIndex] = {
                ...this.dados.tickets[ticketIndex],
                ...updates,
                dataAtualizacao: new Date().toISOString()
            };
            
            AppState.tickets = this.dados.tickets;
            DataUtils.salvarDados('tickets', this.dados.tickets);
            
            return this.dados.tickets[ticketIndex];
        }
        return null;
    }
}

// Inicializar sistema quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.sistema = new SistemaTickets();
    window.sistema.init();
});

// Exportar para uso global
window.SistemaTickets = SistemaTickets;