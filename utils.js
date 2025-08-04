/**
 * Utilitários gerais do sistema
 */

// Configurações globais
const CONFIG = {
    API_BASE_URL: '/api',
    ITEMS_PER_PAGE: 10,
    DATE_FORMAT: 'dd/MM/yyyy HH:mm',
    TOAST_DURATION: 5000
};

// Estado global da aplicação
const AppState = {
    currentUser: null,
    currentSection: 'dashboard',
    tickets: [],
    usuarios: [],
    categorias: [],
    filtros: {
        status: '',
        prioridade: '',
        categoria: '',
        busca: ''
    },
    paginacao: {
        paginaAtual: 1,
        itensPorPagina: CONFIG.ITEMS_PER_PAGE,
        totalItens: 0
    }
};

// Utilitários de data
const DateUtils = {
    formatarData(data) {
        if (!data) return '-';
        const date = new Date(data);
        return date.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    formatarDataRelativa(data) {
        if (!data) return '-';
        const agora = new Date();
        const dataTicket = new Date(data);
        const diffMs = agora - dataTicket;
        const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDias = Math.floor(diffHoras / 24);

        if (diffHoras < 1) {
            return 'Agora mesmo';
        } else if (diffHoras < 24) {
            return `${diffHoras}h atrás`;
        } else if (diffDias < 7) {
            return `${diffDias}d atrás`;
        } else {
            return this.formatarData(data);
        }
    },

    calcularTempoDecorrido(dataInicio, dataFim = null) {
        const inicio = new Date(dataInicio);
        const fim = dataFim ? new Date(dataFim) : new Date();
        const diffMs = fim - inicio;
        const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDias = Math.floor(diffHoras / 24);

        if (diffHoras < 24) {
            return `${diffHoras}h`;
        } else {
            return `${diffDias}d ${diffHoras % 24}h`;
        }
    }
};

// Utilitários de string
const StringUtils = {
    truncar(texto, limite = 50) {
        if (!texto) return '';
        return texto.length > limite ? texto.substring(0, limite) + '...' : texto;
    },

    capitalizar(texto) {
        if (!texto) return '';
        return texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
    },

    removerAcentos(texto) {
        return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    },

    gerarSlug(texto) {
        return this.removerAcentos(texto)
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
    }
};

// Utilitários de validação
const ValidationUtils = {
    email(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    obrigatorio(valor) {
        return valor && valor.toString().trim().length > 0;
    },

    tamanhoMinimo(valor, minimo) {
        return valor && valor.toString().length >= minimo;
    },

    tamanhoMaximo(valor, maximo) {
        return !valor || valor.toString().length <= maximo;
    }
};

// Sistema de notificações toast
const Toast = {
    container: null,

    init() {
        this.container = document.getElementById('toast-container');
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'toast-container';
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    },

    show(mensagem, tipo = 'info', duracao = CONFIG.TOAST_DURATION) {
        if (!this.container) this.init();

        const toast = document.createElement('div');
        toast.className = `toast ${tipo}`;
        
        const icon = this.getIcon(tipo);
        toast.innerHTML = `
            <div class="toast-content">
                <i class="${icon}"></i>
                <span>${mensagem}</span>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Adicionar evento de fechar
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.remove(toast));

        // Adicionar ao container
        this.container.appendChild(toast);

        // Auto remover após duração
        setTimeout(() => this.remove(toast), duracao);

        return toast;
    },

    getIcon(tipo) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        return icons[tipo] || icons.info;
    },

    remove(toast) {
        if (toast && toast.parentNode) {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }
    },

    success(mensagem) {
        return this.show(mensagem, 'success');
    },

    error(mensagem) {
        return this.show(mensagem, 'error');
    },

    warning(mensagem) {
        return this.show(mensagem, 'warning');
    },

    info(mensagem) {
        return this.show(mensagem, 'info');
    }
};

// Utilitários de DOM
const DOMUtils = {
    $(selector) {
        return document.querySelector(selector);
    },

    $$(selector) {
        return document.querySelectorAll(selector);
    },

    createElement(tag, className = '', innerHTML = '') {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (innerHTML) element.innerHTML = innerHTML;
        return element;
    },

    show(element) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) element.style.display = 'block';
    },

    hide(element) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) element.style.display = 'none';
    },

    toggle(element) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) {
            element.style.display = element.style.display === 'none' ? 'block' : 'none';
        }
    },

    addClass(element, className) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) element.classList.add(className);
    },

    removeClass(element, className) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) element.classList.remove(className);
    },

    toggleClass(element, className) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) element.classList.toggle(className);
    }
};

// Utilitários de dados locais
const DataUtils = {
    async carregarDados(arquivo) {
        try {
            const response = await fetch(`data/${arquivo}.json`);
            if (!response.ok) {
                throw new Error(`Erro ao carregar ${arquivo}: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error(`Erro ao carregar dados de ${arquivo}:`, error);
            Toast.error(`Erro ao carregar dados de ${arquivo}`);
            return [];
        }
    },

    async salvarDados(arquivo, dados) {
        try {
            // Em um ambiente real, isso seria uma chamada para API
            localStorage.setItem(`sistema_${arquivo}`, JSON.stringify(dados));
            return true;
        } catch (error) {
            console.error(`Erro ao salvar dados de ${arquivo}:`, error);
            Toast.error(`Erro ao salvar dados de ${arquivo}`);
            return false;
        }
    },

    obterDadosLocais(arquivo) {
        try {
            const dados = localStorage.getItem(`sistema_${arquivo}`);
            return dados ? JSON.parse(dados) : null;
        } catch (error) {
            console.error(`Erro ao obter dados locais de ${arquivo}:`, error);
            return null;
        }
    }
};

// Utilitários de status e prioridade
const StatusUtils = {
    getStatusInfo(status) {
        const statusMap = {
            'ABERTO': { nome: 'Aberto', classe: 'status-aberto', cor: '#ff6b6b' },
            'EM_ANDAMENTO': { nome: 'Em Andamento', classe: 'status-em-andamento', cor: '#4ecdc4' },
            'RESOLVIDO': { nome: 'Resolvido', classe: 'status-resolvido', cor: '#45b7d1' },
            'FECHADO': { nome: 'Fechado', classe: 'status-fechado', cor: '#96ceb4' }
        };
        return statusMap[status] || { nome: status, classe: '', cor: '#6c757d' };
    },

    getPrioridadeInfo(prioridade) {
        const prioridadeMap = {
            'BAIXA': { nome: 'Baixa', classe: 'prioridade-baixa', cor: '#96ceb4', nivel: 1 },
            'MEDIA': { nome: 'Média', classe: 'prioridade-media', cor: '#feca57', nivel: 2 },
            'ALTA': { nome: 'Alta', classe: 'prioridade-alta', cor: '#ff9ff3', nivel: 3 },
            'CRITICA': { nome: 'Crítica', classe: 'prioridade-critica', cor: '#ff6b6b', nivel: 4 }
        };
        return prioridadeMap[prioridade] || { nome: prioridade, classe: '', cor: '#6c757d', nivel: 0 };
    },

    criarBadgeStatus(status) {
        const info = this.getStatusInfo(status);
        return `<span class="status-badge ${info.classe}">${info.nome}</span>`;
    },

    criarBadgePrioridade(prioridade) {
        const info = this.getPrioridadeInfo(prioridade);
        return `<span class="prioridade-badge ${info.classe}">${info.nome}</span>`;
    }
};

// Utilitários de busca e filtros
const FilterUtils = {
    aplicarFiltros(dados, filtros) {
        return dados.filter(item => {
            // Filtro por status
            if (filtros.status && item.status !== filtros.status) {
                return false;
            }

            // Filtro por prioridade
            if (filtros.prioridade && item.prioridade !== filtros.prioridade) {
                return false;
            }

            // Filtro por categoria
            if (filtros.categoria && item.categoria !== filtros.categoria) {
                return false;
            }

            // Filtro por busca textual
            if (filtros.busca) {
                const termoBusca = filtros.busca.toLowerCase();
                const textoItem = `${item.titulo} ${item.descricao} ${item.id}`.toLowerCase();
                if (!textoItem.includes(termoBusca)) {
                    return false;
                }
            }

            return true;
        });
    },

    ordenarDados(dados, campo, direcao = 'asc') {
        return dados.sort((a, b) => {
            let valorA = a[campo];
            let valorB = b[campo];

            // Tratamento especial para datas
            if (campo.includes('data') || campo.includes('Data')) {
                valorA = new Date(valorA);
                valorB = new Date(valorB);
            }

            // Tratamento especial para prioridades
            if (campo === 'prioridade') {
                valorA = StatusUtils.getPrioridadeInfo(valorA).nivel;
                valorB = StatusUtils.getPrioridadeInfo(valorB).nivel;
            }

            if (valorA < valorB) {
                return direcao === 'asc' ? -1 : 1;
            }
            if (valorA > valorB) {
                return direcao === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }
};

// Utilitários de paginação
const PaginationUtils = {
    calcularPaginacao(totalItens, itensPorPagina, paginaAtual) {
        const totalPaginas = Math.ceil(totalItens / itensPorPagina);
        const inicio = (paginaAtual - 1) * itensPorPagina;
        const fim = Math.min(inicio + itensPorPagina, totalItens);

        return {
            totalPaginas,
            paginaAtual,
            inicio,
            fim,
            temAnterior: paginaAtual > 1,
            temProxima: paginaAtual < totalPaginas
        };
    },

    criarControlesPaginacao(paginacao, onPageChange) {
        const container = document.createElement('div');
        container.className = 'pagination';

        // Botão anterior
        const btnAnterior = document.createElement('button');
        btnAnterior.innerHTML = '<i class="fas fa-chevron-left"></i> Anterior';
        btnAnterior.disabled = !paginacao.temAnterior;
        btnAnterior.addEventListener('click', () => {
            if (paginacao.temAnterior) {
                onPageChange(paginacao.paginaAtual - 1);
            }
        });
        container.appendChild(btnAnterior);

        // Números das páginas
        const inicioRange = Math.max(1, paginacao.paginaAtual - 2);
        const fimRange = Math.min(paginacao.totalPaginas, paginacao.paginaAtual + 2);

        for (let i = inicioRange; i <= fimRange; i++) {
            const btnPagina = document.createElement('button');
            btnPagina.textContent = i;
            btnPagina.className = i === paginacao.paginaAtual ? 'active' : '';
            btnPagina.addEventListener('click', () => onPageChange(i));
            container.appendChild(btnPagina);
        }

        // Botão próxima
        const btnProxima = document.createElement('button');
        btnProxima.innerHTML = 'Próxima <i class="fas fa-chevron-right"></i>';
        btnProxima.disabled = !paginacao.temProxima;
        btnProxima.addEventListener('click', () => {
            if (paginacao.temProxima) {
                onPageChange(paginacao.paginaAtual + 1);
            }
        });
        container.appendChild(btnProxima);

        return container;
    }
};

// Inicializar utilitários
document.addEventListener('DOMContentLoaded', () => {
    Toast.init();
});

// Exportar utilitários para uso global
window.AppState = AppState;
window.DateUtils = DateUtils;
window.StringUtils = StringUtils;
window.ValidationUtils = ValidationUtils;
window.Toast = Toast;
window.DOMUtils = DOMUtils;
window.DataUtils = DataUtils;
window.StatusUtils = StatusUtils;
window.FilterUtils = FilterUtils;
window.PaginationUtils = PaginationUtils;