/**
 * Gerenciador de Usuários
 * Responsável por todas as funcionalidades relacionadas aos usuários
 */

class UsuariosManager {
    constructor() {
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.currentFilters = {
            perfil: '',
            departamento: '',
            status: '',
            busca: ''
        };
        this.sortField = 'nome';
        this.sortDirection = 'asc';
    }

    init() {
        this.configurarEventos();
        this.carregarUsuarios();
        this.configurarFiltros();
    }

    configurarEventos() {
        // Eventos serão implementados quando a seção de usuários for desenvolvida
        console.log('UsuariosManager inicializado');
    }

    configurarFiltros() {
        // Implementar filtros de usuários
    }

    carregarUsuarios() {
        // Implementar carregamento de usuários
    }

    // Métodos utilitários para outras partes do sistema
    obterUsuarioPorId(id) {
        return AppState.usuarios.find(u => u.id === id);
    }

    obterUsuariosPorPerfil(perfil) {
        return AppState.usuarios.filter(u => u.perfil === perfil && u.ativo);
    }

    obterTecnicos() {
        return this.obterUsuariosPorPerfil('TECNICO').concat(
            this.obterUsuariosPorPerfil('ADMIN')
        );
    }

    podeGerenciarUsuarios(usuario = null) {
        const user = usuario || AppState.currentUser;
        return user && user.perfil === 'ADMIN';
    }

    formatarNomeUsuario(usuario) {
        if (!usuario) return 'N/A';
        return `${usuario.nome} (${usuario.perfil})`;
    }

    obterAvatarUsuario(usuario) {
        // Gerar avatar baseado nas iniciais
        if (!usuario) return '';
        
        const iniciais = usuario.nome
            .split(' ')
            .map(nome => nome.charAt(0))
            .join('')
            .substring(0, 2)
            .toUpperCase();
        
        return iniciais;
    }

    obterCorPerfil(perfil) {
        const cores = {
            'ADMIN': '#dc3545',
            'TECNICO': '#007bff',
            'USUARIO': '#28a745'
        };
        return cores[perfil] || '#6c757d';
    }
}

// Inicializar e exportar
window.UsuariosManager = new UsuariosManager();