/**
 * Dados iniciais do sistema
 * Este arquivo contém todos os dados necessários para o funcionamento do sistema
 */

// Dados dos usuários
const DADOS_USUARIOS = [
  {
    "id": "USR001",
    "nome": "Administrador",
    "email": "admin@sistema.com",
    "perfil": "ADMIN",
    "departamento": "TI",
    "ativo": true,
    "dataCriacao": "2025-01-01T08:00:00",
    "senha": "admin123"
  },
  {
    "id": "USR002",
    "nome": "Técnico Suporte",
    "email": "tecnico@sistema.com",
    "perfil": "TECNICO",
    "departamento": "Suporte",
    "ativo": true,
    "dataCriacao": "2025-01-01T08:00:00",
    "senha": "tecnico123"
  },
  {
    "id": "USR003",
    "nome": "João Silva",
    "email": "joao.silva@empresa.com",
    "perfil": "USUARIO",
    "departamento": "Vendas",
    "ativo": true,
    "dataCriacao": "2025-01-01T08:00:00",
    "senha": "usuario123"
  },
  {
    "id": "USR004",
    "nome": "Maria Santos",
    "email": "maria.santos@empresa.com",
    "perfil": "USUARIO",
    "departamento": "Marketing",
    "ativo": true,
    "dataCriacao": "2025-01-01T08:00:00",
    "senha": "usuario123"
  }
];

// Dados das categorias
const DADOS_CATEGORIAS = [
  {
    "id": "CAT001",
    "nome": "Hardware",
    "descricao": "Problemas relacionados a equipamentos físicos",
    "cor": "#ff6b6b",
    "ativa": true
  },
  {
    "id": "CAT002",
    "nome": "Software",
    "descricao": "Problemas relacionados a programas e aplicações",
    "cor": "#4ecdc4",
    "ativa": true
  },
  {
    "id": "CAT003",
    "nome": "Rede",
    "descricao": "Problemas de conectividade e internet",
    "cor": "#45b7d1",
    "ativa": true
  },
  {
    "id": "CAT004",
    "nome": "Acesso",
    "descricao": "Problemas de login, senhas e permissões",
    "cor": "#feca57",
    "ativa": true
  },
  {
    "id": "CAT005",
    "nome": "Email",
    "descricao": "Problemas relacionados ao correio eletrônico",
    "cor": "#ff9ff3",
    "ativa": true
  },
  {
    "id": "CAT006",
    "nome": "Impressão",
    "descricao": "Problemas com impressoras e documentos",
    "cor": "#54a0ff",
    "ativa": true
  },
  {
    "id": "CAT007",
    "nome": "Outros",
    "descricao": "Outros tipos de problemas não categorizados",
    "cor": "#96ceb4",
    "ativa": true
  }
];

// Dados dos tickets
const DADOS_TICKETS = [
  {
    "id": "TK001",
    "titulo": "Computador não liga",
    "descricao": "O computador da estação de trabalho 15 não está ligando. Já verifiquei os cabos e a tomada está funcionando.",
    "status": "ABERTO",
    "prioridade": "ALTA",
    "categoria": "Hardware",
    "solicitante": "USR003",
    "responsavel": null,
    "dataCriacao": "2025-01-01T09:30:00",
    "dataAtualizacao": "2025-01-01T09:30:00",
    "dataResolucao": null,
    "anexos": [],
    "tags": ["hardware", "computador", "urgente"],
    "comentarios": []
  },
  {
    "id": "TK002",
    "titulo": "Erro no sistema de vendas",
    "descricao": "O sistema de vendas está apresentando erro 500 quando tento gerar relatórios mensais. O erro começou hoje pela manhã.",
    "status": "EM_ANDAMENTO",
    "prioridade": "CRITICA",
    "categoria": "Software",
    "solicitante": "USR003",
    "responsavel": "USR002",
    "dataCriacao": "2025-01-01T08:15:00",
    "dataAtualizacao": "2025-01-01T10:45:00",
    "dataResolucao": null,
    "anexos": [],
    "tags": ["software", "vendas", "erro500"],
    "comentarios": [
      {
        "id": "COM001",
        "ticketId": "TK002",
        "usuarioId": "USR002",
        "conteudo": "Identifiquei o problema. Parece ser um erro no banco de dados. Estou investigando.",
        "tipo": "COMENTARIO",
        "data": "2025-01-01T10:45:00"
      }
    ]
  },
  {
    "id": "TK003",
    "titulo": "Solicitação de acesso ao sistema financeiro",
    "descricao": "Preciso de acesso ao módulo financeiro do sistema para consultar relatórios de contas a pagar.",
    "status": "RESOLVIDO",
    "prioridade": "MEDIA",
    "categoria": "Acesso",
    "solicitante": "USR004",
    "responsavel": "USR001",
    "dataCriacao": "2024-12-30T14:20:00",
    "dataAtualizacao": "2024-12-31T16:30:00",
    "dataResolucao": "2024-12-31T16:30:00",
    "anexos": [],
    "tags": ["acesso", "financeiro", "permissao"],
    "comentarios": [
      {
        "id": "COM002",
        "ticketId": "TK003",
        "usuarioId": "USR001",
        "conteudo": "Acesso liberado conforme solicitado. Verifique se consegue acessar o módulo financeiro.",
        "tipo": "RESOLUCAO",
        "data": "2024-12-31T16:30:00"
      }
    ]
  },
  {
    "id": "TK004",
    "titulo": "Internet lenta no setor de marketing",
    "descricao": "A conexão com a internet está muito lenta no setor de marketing. Está afetando o trabalho da equipe.",
    "status": "FECHADO",
    "prioridade": "MEDIA",
    "categoria": "Rede",
    "solicitante": "USR004",
    "responsavel": "USR002",
    "dataCriacao": "2024-12-28T11:00:00",
    "dataAtualizacao": "2024-12-29T15:45:00",
    "dataResolucao": "2024-12-29T15:45:00",
    "anexos": [],
    "tags": ["rede", "internet", "lentidao"],
    "comentarios": [
      {
        "id": "COM003",
        "ticketId": "TK004",
        "usuarioId": "USR002",
        "conteudo": "Problema resolvido. Era um cabo de rede danificado que foi substituído.",
        "tipo": "RESOLUCAO",
        "data": "2024-12-29T15:45:00"
      },
      {
        "id": "COM004",
        "ticketId": "TK004",
        "usuarioId": "USR004",
        "conteudo": "Confirmado! A internet voltou ao normal. Obrigada!",
        "tipo": "COMENTARIO",
        "data": "2024-12-29T15:50:00"
      }
    ]
  },
  {
    "id": "TK005",
    "titulo": "Impressora não imprime em cores",
    "descricao": "A impressora do setor administrativo não está imprimindo em cores, apenas em preto e branco.",
    "status": "ABERTO",
    "prioridade": "BAIXA",
    "categoria": "Impressão",
    "solicitante": "USR003",
    "responsavel": null,
    "dataCriacao": "2025-01-01T13:45:00",
    "dataAtualizacao": "2025-01-01T13:45:00",
    "dataResolucao": null,
    "anexos": [],
    "tags": ["impressora", "cores", "administrativo"],
    "comentarios": []
  },
  {
    "id": "TK006",
    "titulo": "Backup do servidor falhou",
    "descricao": "O backup automático do servidor principal falhou na madrugada. Preciso verificar o que aconteceu e executar um backup manual.",
    "status": "EM_ANDAMENTO",
    "prioridade": "ALTA",
    "categoria": "Software",
    "solicitante": "USR001",
    "responsavel": "USR002",
    "dataCriacao": "2025-01-01T07:30:00",
    "dataAtualizacao": "2025-01-01T08:15:00",
    "dataResolucao": null,
    "anexos": [],
    "tags": ["backup", "servidor", "critico"],
    "comentarios": [
      {
        "id": "COM005",
        "ticketId": "TK006",
        "usuarioId": "USR002",
        "conteudo": "Verificando os logs do servidor. Parece que houve um problema de espaço em disco.",
        "tipo": "COMENTARIO",
        "data": "2025-01-01T08:15:00"
      }
    ]
  }
];

// Configurações do sistema
const DADOS_CONFIGURACOES = {
  "sistema": {
    "nome": "Sistema de Tickets de Suporte",
    "versao": "1.0.0",
    "empresa": "Sua Empresa",
    "logo": "",
    "tema": "claro"
  },
  "notificacoes": {
    "email": true,
    "browser": true,
    "som": false
  },
  "tickets": {
    "numeracaoAutomatica": true,
    "prefixo": "TK",
    "statusPadrao": "ABERTO",
    "prioridadePadrao": "MEDIA",
    "tempoLimiteResposta": 24
  },
  "usuarios": {
    "registroLivre": false,
    "perfilPadrao": "USUARIO",
    "senhaObrigatoria": true
  },
  "interface": {
    "ticketsPorPagina": 10,
    "formatoData": "dd/MM/yyyy HH:mm",
    "idioma": "pt-BR"
  }
};

// Função para carregar dados iniciais
function carregarDadosIniciais() {
  return {
    tickets: [...DADOS_TICKETS],
    usuarios: [...DADOS_USUARIOS],
    categorias: [...DADOS_CATEGORIAS],
    configuracoes: { ...DADOS_CONFIGURACOES }
  };
}

// Exportar dados para uso global
window.DADOS_INICIAIS = {
  tickets: DADOS_TICKETS,
  usuarios: DADOS_USUARIOS,
  categorias: DADOS_CATEGORIAS,
  configuracoes: DADOS_CONFIGURACOES,
  carregarDadosIniciais: carregarDadosIniciais
};