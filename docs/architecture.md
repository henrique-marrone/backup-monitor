# BackupMonitor — System Architecture

## Distributed Architecture

```mermaid
flowchart TD
    U["User / Browser"]

    subgraph Docker["Docker Environment"]
        F["React + Nginx<br/>Frontend - Port 3000"]
        A["FastAPI<br/>REST API - Port 8000"]
        W["FastAPI Worker<br/>Port 8001"]
        D[("SQLite Database")]
        V[("Persistent Docker Volume")]

        subgraph Threads["Concurrent Processing"]
            T1["BackupThread_0"]
            T2["BackupThread_1"]
            T3["BackupThread_2"]
            T4["BackupThread_3"]
            T5["BackupThread_4"]
        end

        F <-->|HTTP REST| A
        A <-->|HTTP REST| W
        A <-->|Read / Write| D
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

## Component Responsibilities

| Component | Responsibility |
|---|---|
| React | User interface and dashboard |
| Nginx | Static hosting and reverse proxy |
| FastAPI | REST API and business logic |
| Worker | Sequential and concurrent processing |
| SQLite | Backup job persistence |
| Docker | Service isolation and orchestration |

## Distributed Communication

The frontend communicates with the REST API through HTTP.
The API delegates monitoring operations to an independent
Worker service, which processes backup jobs and returns
execution results.

Each service runs in an isolated container and can be
deployed on separate servers.

## Concurrent Processing

The Worker uses multiple threads to simulate backup
monitoring operations concurrently.

Experimental results:

- Sequential execution: 15 seconds.
- Concurrent execution: 3 seconds.
- Time reduction: 80%.
- Speedup: 5x.
- Number of jobs: 5.

The workload is simulated, but thread execution and
performance measurements are real.