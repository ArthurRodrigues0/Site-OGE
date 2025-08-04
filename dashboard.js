/**
 * Dashboard - Estatísticas e métricas do sistema
 */

class Dashboard {
    constructor() {
        this.charts = {};
        this.refreshInterval = null;
        this.autoRefresh = true;
        this.refreshRate = 30000; // 30 segundos
    }

    init() {
        this.configurarEventos();
        this.carregarDados();
        this.iniciarAutoRefresh();
    }

    configurarEventos() {
        const btnRefresh = DOMUtils.$('#btn-refresh-dashboard');
        if (btnRefresh) {
            btnRefresh.addEventListener('click', () => {
                this.carregarDados();
                Toast.info('Dashboard atualizado');
            });
        }

        // Filtros rápidos do dashboard
        this.configurarFiltrosRapidos();
    }

    configurarFiltrosRapidos() {
        const container = DOMUtils.$('.recent-tickets');
        if (!container) return;

        // Criar filtros rápidos se não existirem
        let filtersContainer = container.querySelector('.dashboard-filters');
        if (!filtersContainer) {
            filtersContainer = document.createElement('div');
            filtersContainer.className = 'dashboard-filters';
            filtersContainer.innerHTML = `
                <div class="filter-chip active" data-filter="todos">Todos</div>
                <div class="filter-chip" data-filter="abertos">Abertos</div>
                <div class="filter-chip" data-filter="criticos">Críticos</div>
                <div class="filter-chip" data-filter="meus">Meus Tickets</div>
            `;
            
            const titulo = container.querySelector('h3');
            if (titulo) {
                titulo.after(filtersContainer);
            }
        }

        // Adicionar eventos aos filtros
        const filterChips = filtersContainer.querySelectorAll('.filter-chip');
        filterChips.forEach(chip => {
            chip.addEventListener('click', () => {
                // Remover active de todos
                filterChips.forEach(c => c.classList.remove('active'));
                // Adicionar active ao clicado
                chip.classList.add('active');
                
                // Aplicar filtro
                const filtro = chip.getAttribute('data-filter');
                this.aplicarFiltroRapido(filtro);
            });
        });
    }

    aplicarFiltroRapido(filtro) {
        let ticketsFiltrados = [...AppState.tickets];

        switch (filtro) {
            case 'abertos':
                ticketsFiltrados = ticketsFiltrados.filter(t => 
                    t.status === 'ABERTO' || t.status === 'EM_ANDAMENTO'
                );
                break;
            case 'criticos':
                ticketsFiltrados = ticketsFiltrados.filter(t => 
                    t.prioridade === 'CRITICA'
                );
                break;
            case 'meus':
                if (AppState.currentUser) {
                    ticketsFiltrados = ticketsFiltrados.filter(t => 
                        t.solicitante === AppState.currentUser.id || 
                        t.responsavel === AppState.currentUser.id
                    );
                }
                break;
            case 'todos':
            default:
                // Manter todos os tickets
                break;
        }

        this.renderizarTicketsRecentes(ticketsFiltrados);
    }

    carregarDados() {
        if (!AppState.tickets || AppState.tickets.length === 0) {
            this.mostrarEstadoVazio();
            return;
        }

        this.atualizarEstatisticas();
        this.atualizarGraficos();
        this.renderizarTicketsRecentes();
    }

    atualizarEstatisticas() {
        const tickets = AppState.tickets;
        
        // Calcular estatísticas
        const stats = {
            total: tickets.length,
            abertos: tickets.filter(t => t.status === 'ABERTO').length,
            emAndamento: tickets.filter(t => t.status === 'EM_ANDAMENTO').length,
            resolvidos: tickets.filter(t => t.status === 'RESOLVIDO').length,
            fechados: tickets.filter(t => t.status === 'FECHADO').length
        };

        // Atualizar cards de estatísticas
        this.atualizarCard('#total-tickets', stats.total);
        this.atualizarCard('#tickets-abertos', stats.abertos);
        this.atualizarCard('#tickets-andamento', stats.emAndamento);
        this.atualizarCard('#tickets-resolvidos', stats.resolvidos);

        // Calcular métricas adicionais
        this.atualizarMetricasAvancadas(tickets);
    }

    atualizarCard(selector, valor, animacao = true) {
        const elemento = DOMUtils.$(selector);
        if (!elemento) return;

        if (animacao) {
            this.animarNumero(elemento, parseInt(elemento.textContent) || 0, valor);
        } else {
            elemento.textContent = valor;
        }
    }

    animarNumero(elemento, valorInicial, valorFinal, duracao = 1000) {
        const inicio = Date.now();
        const diferenca = valorFinal - valorInicial;

        const animar = () => {
            const agora = Date.now();
            const progresso = Math.min((agora - inicio) / duracao, 1);
            const valorAtual = Math.floor(valorInicial + (diferenca * progresso));
            
            elemento.textContent = valorAtual;
            
            if (progresso < 1) {
                requestAnimationFrame(animar);
            }
        };

        requestAnimationFrame(animar);
    }

    atualizarMetricasAvancadas(tickets) {
        // Tempo médio de resolução
        const ticketsResolvidos = tickets.filter(t => t.dataResolucao);
        let tempoMedio = 0;
        
        if (ticketsResolvidos.length > 0) {
            const tempoTotal = ticketsResolvidos.reduce((total, ticket) => {
                const inicio = new Date(ticket.dataCriacao);
                const fim = new Date(ticket.dataResolucao);
                return total + (fim - inicio);
            }, 0);
            
            tempoMedio = Math.round(tempoTotal / ticketsResolvidos.length / (1000 * 60 * 60)); // em horas
        }

        // Criar ou atualizar métricas adicionais
        this.criarMetricasAdicionais({
            tempoMedioResolucao: tempoMedio,
            ticketsCriticosAbertos: tickets.filter(t => t.prioridade === 'CRITICA' && t.status === 'ABERTO').length,
            ticketsVencidos: this.calcularTicketsVencidos(tickets),
            satisfacaoMedia: this.calcularSatisfacaoMedia(tickets)
        });
    }

    criarMetricasAdicionais(metricas) {
        let container = DOMUtils.$('.metrics-row');
        
        if (!container) {
            container = document.createElement('div');
            container.className = 'metrics-row';
            
            const statsGrid = DOMUtils.$('.stats-grid');
            if (statsGrid) {
                statsGrid.after(container);
            }
        }

        container.innerHTML = `
            <div class="metric-card">
                <div class="metric-value">${metricas.tempoMedioResolucao}h</div>
                <div class="metric-label">Tempo Médio de Resolução</div>
            </div>
            <div class="metric-card">
                <div class="metric-value ${metricas.ticketsCriticosAbertos > 0 ? 'text-danger' : ''}">${metricas.ticketsCriticosAbertos}</div>
                <div class="metric-label">Tickets Críticos Abertos</div>
            </div>
            <div class="metric-card">
                <div class="metric-value ${metricas.ticketsVencidos > 0 ? 'text-warning' : ''}">${metricas.ticketsVencidos}</div>
                <div class="metric-label">Tickets Vencidos</div>
            </div>
            <div class="metric-card">
                <div class="metric-value">${metricas.satisfacaoMedia}%</div>
                <div class="metric-label">Satisfação Média</div>
            </div>
        `;
    }

    calcularTicketsVencidos(tickets) {
        const agora = new Date();
        const limiteHoras = 24; // SLA padrão de 24 horas
        
        return tickets.filter(ticket => {
            if (ticket.status === 'FECHADO' || ticket.status === 'RESOLVIDO') {
                return false;
            }
            
            const dataCriacao = new Date(ticket.dataCriacao);
            const diffHoras = (agora - dataCriacao) / (1000 * 60 * 60);
            
            // Tickets críticos: 4 horas, Alta: 8 horas, Média: 24 horas, Baixa: 48 horas
            const sla = {
                'CRITICA': 4,
                'ALTA': 8,
                'MEDIA': 24,
                'BAIXA': 48
            };
            
            return diffHoras > (sla[ticket.prioridade] || limiteHoras);
        }).length;
    }

    calcularSatisfacaoMedia(tickets) {
        // Simulação de satisfação baseada no tempo de resolução
        const ticketsResolvidos = tickets.filter(t => t.dataResolucao);
        
        if (ticketsResolvidos.length === 0) return 85; // Valor padrão
        
        let satisfacaoTotal = 0;
        
        ticketsResolvidos.forEach(ticket => {
            const inicio = new Date(ticket.dataCriacao);
            const fim = new Date(ticket.dataResolucao);
            const horasResolucao = (fim - inicio) / (1000 * 60 * 60);
            
            // Calcular satisfação baseada no tempo (quanto menor, melhor)
            let satisfacao = 100;
            if (horasResolucao > 48) satisfacao = 60;
            else if (horasResolucao > 24) satisfacao = 75;
            else if (horasResolucao > 8) satisfacao = 85;
            else if (horasResolucao > 4) satisfacao = 95;
            
            satisfacaoTotal += satisfacao;
        });
        
        return Math.round(satisfacaoTotal / ticketsResolvidos.length);
    }

    atualizarGraficos() {
        this.criarGraficoStatus();
        this.criarGraficoPrioridade();
    }

    criarGraficoStatus() {
        const canvas = DOMUtils.$('#statusChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Destruir gráfico anterior se existir
        if (this.charts.status) {
            this.charts.status.destroy();
        }

        const tickets = AppState.tickets;
        const dadosStatus = {
            'Aberto': tickets.filter(t => t.status === 'ABERTO').length,
            'Em Andamento': tickets.filter(t => t.status === 'EM_ANDAMENTO').length,
            'Resolvido': tickets.filter(t => t.status === 'RESOLVIDO').length,
            'Fechado': tickets.filter(t => t.status === 'FECHADO').length
        };

        this.charts.status = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(dadosStatus),
                datasets: [{
                    data: Object.values(dadosStatus),
                    backgroundColor: [
                        '#ff6b6b', // Aberto
                        '#4ecdc4', // Em Andamento
                        '#45b7d1', // Resolvido
                        '#96ceb4'  // Fechado
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed * 100) / total).toFixed(1);
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    criarGraficoPrioridade() {
        const canvas = DOMUtils.$('#prioridadeChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Destruir gráfico anterior se existir
        if (this.charts.prioridade) {
            this.charts.prioridade.destroy();
        }

        const tickets = AppState.tickets;
        const dadosPrioridade = {
            'Baixa': tickets.filter(t => t.prioridade === 'BAIXA').length,
            'Média': tickets.filter(t => t.prioridade === 'MEDIA').length,
            'Alta': tickets.filter(t => t.prioridade === 'ALTA').length,
            'Crítica': tickets.filter(t => t.prioridade === 'CRITICA').length
        };

        this.charts.prioridade = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(dadosPrioridade),
                datasets: [{
                    label: 'Tickets por Prioridade',
                    data: Object.values(dadosPrioridade),
                    backgroundColor: [
                        '#96ceb4', // Baixa
                        '#feca57', // Média
                        '#ff9ff3', // Alta
                        '#ff6b6b'  // Crítica
                    ],
                    borderColor: [
                        '#7fb3a3',
                        '#e6b800',
                        '#ff85e6',
                        '#ff5252'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed.y} tickets`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    renderizarTicketsRecentes(ticketsFiltrados = null) {
        const container = DOMUtils.$('#recent-tickets-list');
        if (!container) return;

        const tickets = ticketsFiltrados || AppState.tickets;
        
        // Ordenar por data de criação (mais recentes primeiro)
        const ticketsRecentes = tickets
            .sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao))
            .slice(0, 10); // Mostrar apenas os 10 mais recentes

        if (ticketsRecentes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>Nenhum ticket encontrado</h3>
                    <p>Não há tickets para exibir no momento.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = ticketsRecentes.map(ticket => {
            const solicitante = AppState.usuarios.find(u => u.id === ticket.solicitante);
            const isUrgent = ticket.prioridade === 'CRITICA' && ticket.status === 'ABERTO';
            
            return `
                <div class="ticket-item ${isUrgent ? 'urgent' : ''}" data-ticket-id="${ticket.id}">
                    <div class="ticket-header">
                        <div class="ticket-title">${StringUtils.truncar(ticket.titulo, 45)}</div>
                        <div class="ticket-id">${ticket.id}</div>
                    </div>
                    <div class="ticket-meta">
                        <div class="ticket-info">
                            ${StatusUtils.criarBadgeStatus(ticket.status)}
                            ${StatusUtils.criarBadgePrioridade(ticket.prioridade)}
                            <span class="ticket-category" style="color: ${this.obterCorCategoria(ticket.categoria)}">
                                ${ticket.categoria}
                            </span>
                        </div>
                        <div class="ticket-date">${DateUtils.formatarDataRelativa(ticket.dataCriacao)}</div>
                    </div>
                    <div class="ticket-requester">
                        <i class="fas fa-user"></i>
                        <span>${solicitante ? solicitante.nome : 'N/A'}</span>
                    </div>
                </div>
            `;
        }).join('');

        // Adicionar eventos de clique
        const ticketItems = container.querySelectorAll('.ticket-item');
        ticketItems.forEach(item => {
            item.addEventListener('click', () => {
                const ticketId = item.getAttribute('data-ticket-id');
                if (window.TicketsManager) {
                    window.TicketsManager.visualizarTicket(ticketId);
                }
            });
        });
    }

    obterCorCategoria(nomeCategoria) {
        const categoria = AppState.categorias.find(c => c.nome === nomeCategoria);
        return categoria ? categoria.cor : '#6c757d';
    }

    mostrarEstadoVazio() {
        const container = DOMUtils.$('#recent-tickets-list');
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-ticket-alt"></i>
                    <h3>Nenhum ticket cadastrado</h3>
                    <p>Comece criando seu primeiro ticket de suporte.</p>
                    <button class="btn btn-primary" onclick="window.sistema.mostrarSecao('novo-ticket')">
                        <i class="fas fa-plus"></i> Criar Primeiro Ticket
                    </button>
                </div>
            `;
        }

        // Zerar estatísticas
        this.atualizarCard('#total-tickets', 0, false);
        this.atualizarCard('#tickets-abertos', 0, false);
        this.atualizarCard('#tickets-andamento', 0, false);
        this.atualizarCard('#tickets-resolvidos', 0, false);
    }

    iniciarAutoRefresh() {
        if (this.autoRefresh && !this.refreshInterval) {
            this.refreshInterval = setInterval(() => {
                // Só atualizar se a seção dashboard estiver ativa
                if (AppState.currentSection === 'dashboard') {
                    this.carregarDados();
                }
            }, this.refreshRate);
        }
    }

    pararAutoRefresh() {
        if (this.refreshInterval) {
            clearInterval(this.refreshInterval);
            this.refreshInterval = null;
        }
    }

    destruir() {
        // Limpar gráficos
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
        
        // Parar auto refresh
        this.pararAutoRefresh();
    }

    // Método para exportar dados do dashboard
    exportarDados() {
        const dados = {
            estatisticas: this.obterEstatisticas(),
            tickets: AppState.tickets,
            dataExportacao: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `dashboard-${DateUtils.formatarData(new Date()).replace(/[\/\s:]/g, '-')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        URL.revokeObjectURL(url);
        Toast.success('Dados do dashboard exportados com sucesso!');
    }

    obterEstatisticas() {
        const tickets = AppState.tickets;
        
        return {
            total: tickets.length,
            porStatus: {
                abertos: tickets.filter(t => t.status === 'ABERTO').length,
                emAndamento: tickets.filter(t => t.status === 'EM_ANDAMENTO').length,
                resolvidos: tickets.filter(t => t.status === 'RESOLVIDO').length,
                fechados: tickets.filter(t => t.status === 'FECHADO').length
            },
            porPrioridade: {
                baixa: tickets.filter(t => t.prioridade === 'BAIXA').length,
                media: tickets.filter(t => t.prioridade === 'MEDIA').length,
                alta: tickets.filter(t => t.prioridade === 'ALTA').length,
                critica: tickets.filter(t => t.prioridade === 'CRITICA').length
            },
            porCategoria: this.obterEstatisticasPorCategoria(tickets)
        };
    }

    obterEstatisticasPorCategoria(tickets) {
        const stats = {};
        AppState.categorias.forEach(categoria => {
            stats[categoria.nome] = tickets.filter(t => t.categoria === categoria.nome).length;
        });
        return stats;
    }
}

// Inicializar e exportar
window.Dashboard = new Dashboard();