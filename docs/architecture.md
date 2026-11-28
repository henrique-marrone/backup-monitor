# 🏗️ BackupMonitor — Arquitetura do Sistema Distribuído

## 1. Introdução

O BackupMonitor foi desenvolvido utilizando uma arquitetura
distribuída, na qual diferentes componentes possuem
responsabilidades específicas e se comunicam por meio
de requisições HTTP.

A separação dos serviços permite maior organização,
modularidade, isolamento e facilidade de manutenção.

## 2. Diagrama da arquitetura

```mermaid
flowchart TD
    U["Usuário / Navegador"]

    subgraph Docker["Ambiente Docker"]
        F["React + Nginx<br/>Frontend - Porta 3000"]
        A["FastAPI<br/>API RESTful - Porta 8000"]
        W["FastAPI Worker<br/>Porta 8001"]
        D[("Banco de Dados SQLite")]
        V[("Volume Persistente Docker")]

        subgraph Threads["Processamento Concorrente"]
            T1["BackupThread_0"]
            T2["BackupThread_1"]
            T3["BackupThread_2"]
            T4["BackupThread_3"]
            T5["BackupThread_4"]
        end

        F <-->|HTTP REST| A
        A <-->|HTTP REST| W
        A <-->|Leitura e Escrita| D
        D --- V

        W --> T1
        W --> T2
        W --> T3
        W --> T4
        W --> T5
    end

    U <-->|HTTP| F

    style F fill:#064e3b,color:#fff
    style A fill:#1e3a8a,color:#fff
    style W fill:#581c87,color:#fff
    style D fill:#854d0e,color:#fff
```

## 3. Componentes da arquitetura

### 3.1 Frontend — React

Responsável pela interface gráfica e pela interação
com o usuário.

Suas principais responsabilidades são:

- Apresentar o dashboard;
- Exibir indicadores e gráficos;
- Permitir o gerenciamento dos backups;
- Solicitar operações de monitoramento;
- Apresentar os resultados das Threads;
- Comparar o desempenho das execuções.

### 3.2 Nginx

Responsável por disponibilizar os arquivos compilados
do frontend e atuar como proxy reverso.

O Nginx encaminha as requisições destinadas à API
por meio da rede interna do Docker.

Essa abordagem simplifica a comunicação entre o navegador
e o backend.

### 3.3 Backend — FastAPI

Responsável pelas regras de negócio e pela disponibilização
da API RESTful.

Suas principais responsabilidades são:

- Receber requisições HTTP;
- Validar os dados recebidos;
- Executar operações CRUD;
- Consultar o banco de dados;
- Calcular indicadores do dashboard;
- Solicitar processamento ao Worker;
- Atualizar os resultados do monitoramento.

### 3.4 Worker Service

Serviço independente responsável pelo processamento
das operações simuladas de monitoramento.

O Worker permite executar as tarefas em dois modos:

- Processamento sequencial;
- Processamento concorrente.

A separação do Worker permite isolar a responsabilidade
de processamento das regras de negócio da API principal.

### 3.5 Banco de dados — SQLite

Responsável pelo armazenamento persistente dos registros
de backup.

Foi escolhido por sua simplicidade, facilidade de configuração
e adequação ao escopo acadêmico do projeto.

O banco de dados é armazenado em um volume persistente
do Docker.

## 4. Comunicação entre os serviços

A comunicação ocorre utilizando o protocolo HTTP
e dados no formato JSON.

O fluxo de monitoramento funciona da seguinte maneira:

1. O usuário solicita uma operação pelo dashboard.
2. O frontend envia uma requisição para a API RESTful.
3. A API consulta os backups cadastrados.
4. A API encaminha as tarefas ao Worker.
5. O Worker processa as tarefas.
6. O Worker retorna os resultados para a API.
7. A API atualiza os registros no banco de dados.
8. O frontend consulta e apresenta os resultados.

### Diagrama de sequência

```mermaid
sequenceDiagram
    actor U as Usuário
    participant F as Frontend
    participant A as API RESTful
    participant D as SQLite
    participant W as Worker

    U->>F: Solicita monitoramento
    F->>A: POST /monitor
    A->>D: Consulta backups
    D-->>A: Retorna registros
    A->>W: POST /process
    W->>W: Processamento das tarefas
    W-->>A: Resultados e tempos
    A->>D: Atualiza registros
    A-->>F: Retorna resultados
    F-->>U: Exibe indicadores e gráficos
```

## 5. Processamento concorrente com Threads

### 5.1 Processamento sequencial

No processamento sequencial, as tarefas são executadas
individualmente, uma após a outra.

```mermaid
flowchart LR
    I["Início"] --> T1["Backup 1 - 3s"]
    T1 --> T2["Backup 2 - 3s"]
    T2 --> T3["Backup 3 - 3s"]
    T3 --> T4["Backup 4 - 3s"]
    T4 --> T5["Backup 5 - 3s"]
    T5 --> F["Total: 15 segundos"]
```

### 5.2 Processamento concorrente

No processamento concorrente, múltiplas Threads
executam as tarefas simultaneamente.

A implementação utiliza ThreadPoolExecutor,
disponibilizado pela biblioteca concurrent.futures
do Python.

```mermaid
flowchart TD
    I["Início"] --> P["Thread Pool"]

    P --> T1["Thread 0 - Backup 1"]
    P --> T2["Thread 1 - Backup 2"]
    P --> T3["Thread 2 - Backup 3"]
    P --> T4["Thread 3 - Backup 4"]
    P --> T5["Thread 4 - Backup 5"]

    T1 --> F["Total: 3 segundos"]
    T2 --> F
    T3 --> F
    T4 --> F
    T5 --> F
```

## 6. Por que utilizar Threads?

Em ambientes de infraestrutura, operações de monitoramento
podem depender de respostas de servidores, requisições
de rede e outras atividades de entrada e saída.

A utilização de Threads permite que outras tarefas avancem
enquanto uma determinada operação aguarda sua conclusão.

Isso reduz o tempo total de processamento em cargas
adequadas à concorrência.

No BackupMonitor, esse comportamento é demonstrado
por meio de operações simuladas de monitoramento.

## 7. Resultados experimentais

| Indicador | Sequencial | Concorrente |
|---|---:|---:|
| Quantidade de tarefas | 5 | 5 |
| Threads de processamento | 1 | 5 |
| Tempo total | 15s | 3s |

Resultados obtidos:

- Redução de 80% no tempo de processamento;
- Ganho de velocidade de 5 vezes;
- Economia de 12 segundos;
- Execução concorrente de cinco tarefas.

Os resultados correspondem ao cenário experimental
com tarefas simuladas de três segundos.

Não representam uma garantia de desempenho para
operações reais de backup.

## 8. Características de um sistema distribuído

O BackupMonitor apresenta as seguintes características:

### Separação de responsabilidades

Cada componente possui uma função específica dentro
da arquitetura.

### Comunicação em rede

A API e o Worker se comunicam utilizando requisições HTTP.

### Independência dos serviços

Os serviços são executados em containers independentes.

### Distribuição física

Embora executados localmente durante o desenvolvimento,
os serviços podem ser implantados em diferentes servidores,
mediante configuração de rede e endereçamento.

### Escalabilidade

A arquitetura pode evoluir para múltiplas instâncias
da API e do Worker.

### Isolamento

O Docker permite separar as dependências e os ambientes
de execução de cada serviço.

## 9. Decisões técnicas

| Tecnologia | Justificativa |
|---|---|
| React | Interface dinâmica e componentes reutilizáveis |
| FastAPI | Desenvolvimento de APIs e documentação automática |
| Python | Facilidade de implementação e suporte à concorrência |
| ThreadPoolExecutor | Gerenciamento de múltiplas Threads |
| SQLite | Simplicidade e persistência local |
| Docker | Isolamento e portabilidade dos serviços |
| Docker Compose | Gerenciamento integrado dos containers |
| Nginx | Hospedagem do frontend e proxy reverso |
| Mermaid | Documentação visual da arquitetura |

## 10. Limitações da arquitetura atual

- Ausência de autenticação e autorização;
- Banco de dados SQLite centralizado;
- Ausência de balanceamento de carga;
- Ausência de filas de processamento distribuído;
- Histórico de execuções não persistente;
- Operações de monitoramento simuladas.

Essas limitações são compatíveis com o escopo acadêmico
e representam oportunidades de evolução futura.

## 11. Conclusão

A arquitetura do BackupMonitor demonstra a aplicação
prática dos conceitos de Sistemas Distribuídos,
API RESTful, Threads e conteinerização.

A separação dos serviços permite compreender como
diferentes componentes podem colaborar por meio
de comunicação em rede para executar uma tarefa comum.

A arquitetura também estabelece uma base para futuras
implementações em ambientes de Computação em Nuvem.