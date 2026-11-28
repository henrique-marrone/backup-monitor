# ☁️ BackupMonitor — Proposta de Implantação em Nuvem

## 1. Introdução

A Computação em Nuvem permite disponibilizar aplicações
e recursos computacionais por meio da internet,
reduzindo a necessidade de infraestrutura física própria.

Para o BackupMonitor, foi elaborada uma proposta
de implantação utilizando a Amazon Web Services (AWS).

A proposta considera uma arquitetura inicial simplificada
e uma arquitetura futura preparada para atender
uma quantidade maior de usuários.

## 2. Provedor de nuvem escolhido

Amazon Web Services (AWS).

A escolha foi realizada considerando a disponibilidade
de serviços de computação, armazenamento, segurança,
monitoramento e escalabilidade.

## 3. Onde a aplicação seria hospedada?

Inicialmente, o BackupMonitor seria hospedado em uma
instância Amazon EC2 executando Ubuntu Linux.

Nessa instância seriam instalados Docker e Docker Compose,
permitindo executar os mesmos containers utilizados
no ambiente de desenvolvimento.

Os serviços seriam:

- Frontend React com Nginx;
- Backend FastAPI;
- Worker Service;
- Banco de dados SQLite.

O armazenamento persistente seria mantido em um volume
Amazon EBS associado à instância.

## 4. Arquitetura inicial na AWS

```mermaid
flowchart TD
    U["Usuários"] --> I["Internet / HTTPS"]

    subgraph AWS["Amazon Web Services"]
        subgraph VPC["Amazon VPC"]
            SG["Security Group"]

            subgraph EC2["Amazon EC2 - Ubuntu"]
                F["React + Nginx"]
                A["FastAPI RESTful"]
                W["Worker Service"]
                D[("SQLite")]

                F <-->|HTTP| A
                A <-->|HTTP| W
                A <--> D
            end

            SG --> F
        end

        D --- EBS[("Amazon EBS")]
        EC2 -.-> CW["Amazon CloudWatch"]
    end

    I --> SG

    style F fill:#064e3b,color:#fff
    style A fill:#1e3a8a,color:#fff
    style W fill:#581c87,color:#fff
    style EBS fill:#854d0e,color:#fff
```

## 5. Serviços AWS utilizados na proposta

| Serviço | Finalidade |
|---|---|
| Amazon EC2 | Hospedagem da aplicação |
| Amazon EBS | Armazenamento persistente |
| Amazon VPC | Isolamento e organização da rede |
| Security Groups | Controle do tráfego de rede |
| Amazon CloudWatch | Monitoramento e centralização de logs |
| Amazon Route 53 | Gerenciamento de domínio e DNS, se necessário |

## 6. Como os usuários acessariam o sistema?

Os usuários acessariam o BackupMonitor por meio
de um navegador web conectado à internet.

A aplicação poderia ser disponibilizada utilizando
um domínio próprio e o protocolo HTTPS.

O Nginx receberia as requisições dos usuários
e encaminharia as operações necessárias para a API.

A API e o Worker permaneceriam em uma rede interna,
sem necessidade de exposição direta à internet.

O acesso externo à aplicação seria controlado
por meio dos Security Groups da AWS.

## 7. Etapas propostas para implantação

1. Criar uma instância Amazon EC2 com Ubuntu Linux.
2. Configurar a rede e os Security Groups.
3. Instalar Docker, Docker Compose e Git.
4. Clonar o repositório do BackupMonitor.
5. Configurar as variáveis de ambiente.
6. Configurar o armazenamento persistente.
7. Ajustar as portas expostas pelos containers.
8. Configurar o domínio e o certificado HTTPS.
9. Iniciar os serviços utilizando Docker Compose.
10. Validar a disponibilidade da aplicação.
11. Configurar monitoramento e coleta de logs.

### Comando de inicialização

```bash
docker compose up --build -d
```

A configuração de produção deverá expor somente
as portas necessárias ao acesso externo.

## 8. Vantagens da Computação em Nuvem

### 8.1 Acessibilidade

Permite acessar a aplicação remotamente, sem depender
da máquina utilizada durante o desenvolvimento.

### 8.2 Escalabilidade

Permite aumentar os recursos computacionais
conforme a demanda da aplicação.

### 8.3 Flexibilidade

Possibilita alterar configurações de processamento,
memória e armazenamento de acordo com a necessidade.

### 8.4 Monitoramento centralizado

Permite acompanhar indicadores de infraestrutura,
logs e disponibilidade dos serviços.

### 8.5 Persistência de dados

Possibilita utilizar volumes de armazenamento persistente,
independentes do ciclo de vida dos containers.

### 8.6 Redução da infraestrutura física

Elimina a necessidade de manter servidores físicos próprios
para hospedar a aplicação.

### 8.7 Segurança

Disponibiliza mecanismos de controle de acesso,
isolamento de rede e proteção da comunicação.

Esses mecanismos precisam ser corretamente configurados
para garantir a proteção do ambiente.

## 9. Como o sistema poderia crescer?

Inicialmente, uma única instância EC2 seria suficiente
para uma demonstração acadêmica ou uma carga reduzida.

Com o aumento da quantidade de usuários e operações,
a arquitetura poderia evoluir por meio de duas estratégias.

### 9.1 Escalabilidade vertical

Consiste em aumentar os recursos de uma instância existente.

Exemplos:

- Aumentar a quantidade de memória RAM;
- Aumentar a capacidade de processamento;
- Aumentar o armazenamento disponível.

### 9.2 Escalabilidade horizontal

Consiste em adicionar novas instâncias ou containers
para distribuir a carga de trabalho.

Exemplos:

- Múltiplas instâncias da API;
- Múltiplos Workers;
- Balanceamento de requisições;
- Processamento distribuído por filas;
- Banco de dados centralizado.

## 10. Arquitetura escalável proposta

```mermaid
flowchart TD
    U["Usuários"] --> LB["Application Load Balancer"]

    subgraph AWS["AWS - Arquitetura Escalável"]
        LB --> F["Frontend"]

        subgraph API["Amazon ECS / Fargate"]
            A1["API - Instância 1"]
            A2["API - Instância 2"]
        end

        F --> A1
        F --> A2

        A1 --> RDS[("Amazon RDS - PostgreSQL")]
        A2 --> RDS

        A1 --> Q["Amazon SQS"]
        A2 --> Q

        subgraph Workers["Workers Distribuídos"]
            W1["Worker 1"]
            W2["Worker 2"]
            W3["Worker 3"]
        end

        Q --> W1
        Q --> W2
        Q --> W3

        W1 --> RDS
        W2 --> RDS
        W3 --> RDS

        A1 -.-> CW["Amazon CloudWatch"]
        A2 -.-> CW
        W1 -.-> CW
        W2 -.-> CW
        W3 -.-> CW
    end
```

## 11. Serviços para escalabilidade futura

| Serviço | Finalidade |
|---|---|
| Amazon ECS | Orquestração de containers |
| AWS Fargate | Execução de containers gerenciados |
| Application Load Balancer | Distribuição de requisições |
| Amazon RDS | Banco de dados PostgreSQL gerenciado |
| Amazon SQS | Fila de processamento de tarefas |
| Amazon CloudWatch | Monitoramento e observabilidade |
| ECS Service Auto Scaling | Ajuste automático da quantidade de tarefas |

## 12. Evolução do processamento distribuído

Na arquitetura atual, a API encaminha as solicitações
diretamente para o Worker utilizando HTTP.

Em uma arquitetura de maior escala, as tarefas poderiam
ser encaminhadas para uma fila Amazon SQS.

Múltiplos Workers consumiriam as tarefas dessa fila,
permitindo distribuir o processamento entre diferentes
instâncias.

Cada Worker também poderia continuar utilizando Threads
internamente para executar múltiplas tarefas concorrentes.

Essa evolução exigiria alterações na aplicação para
implementar processamento assíncrono, controle de tarefas,
persistência dos resultados e tratamento de falhas.

## 13. Segurança em nuvem

Para uma implantação em produção, seriam adotadas
as seguintes medidas:

- Comunicação utilizando HTTPS;
- Autenticação e autorização de usuários;
- Controle de acesso utilizando AWS IAM;
- Configuração adequada dos Security Groups;
- Isolamento da API e do Worker;
- Proteção das variáveis de ambiente;
- Criptografia dos dados armazenados;
- Monitoramento de eventos e logs;
- Atualização periódica das dependências;
- Backups do banco de dados.

Essas medidas representam recomendações para uma futura
implantação e não estão integralmente implementadas
no protótipo atual.

## 14. Considerações sobre custos

A utilização de serviços AWS pode gerar custos
relacionados a processamento, armazenamento,
transferência de dados e serviços gerenciados.

A arquitetura inicial foi proposta considerando
a simplicidade operacional e a utilização reduzida
de recursos.

Uma implantação real deverá considerar estimativas
de custo e mecanismos de controle de orçamento.

## 15. Status da implantação

O BackupMonitor encontra-se funcional em ambiente local,
utilizando Docker Compose.

A implantação na AWS é apresentada como uma proposta
de arquitetura, conforme permitido pelos requisitos
do trabalho acadêmico.

Nenhum recurso de nuvem foi contratado ou provisionado
para esta demonstração.

## 16. Conclusão

A proposta de implantação em nuvem demonstra como
o BackupMonitor poderia ser disponibilizado remotamente,
utilizando recursos computacionais da AWS.

A arquitetura permite iniciar com uma infraestrutura
simplificada e evoluir gradualmente para um ambiente
distribuído, escalável e preparado para cargas maiores.

Dessa forma, o projeto demonstra a aplicação dos conceitos
de Computação em Nuvem em conjunto com Sistemas Distribuídos,
APIs RESTful e processamento concorrente.