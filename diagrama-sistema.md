# Diagramas do Sistema de Tickets

## Diagrama de Classes Principais

```mermaid
classDiagram
    class Ticket {
        -String id
        -String titulo
        -String descricao
        -StatusTicket status
        -PrioridadeTicket prioridade
        -String categoria
        -String solicitante
        -String responsavel
        -Date dataCriacao
        -Date dataAtualizacao
        -Date dataResolucao
        -List anexos
        -List tags
        +criarTicket()
        +atualizarStatus()
        +adicionarComentario()
        +atribuirResponsavel()
    }

    class Usuario {
        -String id
        -String nome
        -String email
        -PerfilUsuario perfil
        -String departamento
        -boolean ativo
        -Date dataCriacao
        +autenticar()
        +alterarPerfil()
        +listarTickets()
    }

    class Comentario {
        -String id
        -String ticketId
        -String usuario
        -String conteudo
        -TipoComentario tipo
        -Date data
        +adicionarComentario()
        +editarComentario()
    }

    class Categoria {
        -String id
        -String nome
        -String descricao
        -String cor
        -boolean ativa
        +criarCategoria()
        +editarCategoria()
    }

    class SistemaTickets {
        -List tickets
        -List usuarios
        -List categorias
        +criarTicket()
        +buscarTickets()
        +gerarRelatorio()
        +enviarNotificacao()
    }

    Ticket "1" --> "*" Comentario
    Usuario "1" --> "*" Ticket
    Categoria "1" --> "*" Ticket
    SistemaTickets --> Ticket
    SistemaTickets --> Usuario
    SistemaTickets --> Categoria
```

## Fluxo de Estados do Ticket

```mermaid
stateDiagram-v2
    [*] --> Aberto: Usuário cria ticket
    Aberto --> EmAndamento: Técnico assume
    EmAndamento --> Resolvido: Técnico resolve
    Resolvido --> Fechado: Usuário confirma
    Resolvido --> EmAndamento: Usuário rejeita
    EmAndamento --> Aberto: Técnico libera
    Fechado --> [*]: Ticket finalizado
    
    note right of Aberto
        Aguardando atendimento
        Pode ser assumido por técnico
    end note
    
    note right of EmAndamento
        Sendo trabalhado
        Pode receber comentários
    end note
    
    note right of Resolvido
        Aguardando confirmação
        do usuário solicitante
    end note
```

## Arquitetura de Componentes

```mermaid
graph TB
    subgraph "Frontend - Interface Web"
        A[Dashboard] --> B[Gestão de Tickets]
        A --> C[Relatórios]
        A --> D[Usuários]
        B --> E[Criar Ticket]
        B --> F[Listar Tickets]
        B --> G[Visualizar Ticket]
    end
    
    subgraph "Backend - Lógica Java"
        H[SistemaTickets.java]
        I[GerenciadorUsuarios.java]
        J[GerenciadorRelatorios.java]
        K[ValidadorDados.java]
    end
    
    subgraph "Dados - Armazenamento"
        L[tickets.json]
        M[usuarios.json]
        N[categorias.json]
        O[configuracoes.json]
    end
    
    A --> H
    B --> H
    C --> J
    D --> I
    H --> L
    I --> M
    J --> L
    H --> N
    H --> K
```

## Fluxo de Interação do Usuário

```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant B as Backend
    participant D as Dados
    
    U->>F: Acessa sistema
    F->>B: Carrega dados iniciais
    B->>D: Busca tickets e usuários
    D-->>B: Retorna dados
    B-->>F: Dados formatados
    F-->>U: Exibe dashboard
    
    U->>F: Cria novo ticket
    F->>B: Valida dados do ticket
    B->>K: Valida campos obrigatórios
    K-->>B: Validação OK
    B->>D: Salva novo ticket
    D-->>B: Ticket salvo
    B-->>F: Confirmação
    F-->>U: Ticket criado com sucesso