# BackupMonitor

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Python](https://img.shields.io/badge/Python-Backend-3776AB?logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-REST_API-009688?logo=fastapi)
![Docker](https://img.shields.io/badge/Docker-Containers-2496ED?logo=docker)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite)
![AWS](https://img.shields.io/badge/AWS-Cloud_Architecture-FF9900)
![Status](https://img.shields.io/badge/Status-Functional-success)

## About

BackupMonitor is a distributed backup monitoring platform
developed as an academic Computer Science project.

The application demonstrates distributed systems,
RESTful APIs, multithreading, containerization and
cloud computing concepts through a simulated enterprise
backup monitoring environment.

## Features

- Interactive monitoring dashboard.
- Backup job management.
- Complete CRUD operations.
- Backup status visualization.
- Sequential processing.
- Concurrent processing using threads.
- Performance comparison.
- Thread activity visualization.
- Distributed service communication.
- Persistent database storage.
- Docker-based deployment.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| HTTP Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Concurrency | ThreadPoolExecutor |
| Database | SQLite |
| Reverse Proxy | Nginx |
| Infrastructure | Docker Compose |
| Cloud Proposal | AWS |

## Architecture

```mermaid
flowchart LR
    U["User"] --> F["React + Nginx"]
    F <--> A["FastAPI REST API"]
    A <--> W["Worker Service"]
    A <--> D[("SQLite")]
    W --> T["Thread Pool"]
```

## Performance Results

The system was tested with five simulated backup jobs.

| Metric | Result |
|---|---:|
| Sequential execution | 15 seconds |
| Concurrent execution | 3 seconds |
| Time reduction | 80% |
| Speedup | 5x |
| Concurrent threads | 5 |

These results demonstrate the benefits of concurrent
processing for simulated I/O-bound workloads.

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | API health check |
| GET | /backups | List backup jobs |
| GET | /backups/{id} | Retrieve backup job |
| POST | /backups | Create backup job |
| PUT | /backups/{id} | Update backup job |
| DELETE | /backups/{id} | Delete backup job |
| GET | /dashboard | Dashboard metrics |
| POST | /monitor | Execute monitoring |
| POST | /seed | Initialize demo data |

## Getting Started

### Requirements

- Docker
- Docker Compose

### Running the Application

```bash
docker compose up --build -d
```

On Linux, sudo may be required depending on Docker
permissions.

### Available Services

| Service | Address |
|---|---|
| Dashboard | http://localhost:3000 |
| API Documentation | http://localhost:8000/docs |
| Worker Documentation | http://localhost:8001/docs |

### Stop the Application

```bash
docker compose down
```

## Documentation

- [Distributed Architecture](docs/architecture.md)
- [Cloud Deployment Proposal](docs/cloud-deployment.md)

## Academic Objectives

- Distributed Systems
- RESTful API Development
- Multithreading
- Concurrent Processing
- Cloud Computing
- Software Architecture
- Containerization

## Future Improvements

- User authentication and authorization.
- Persistent execution history.
- PostgreSQL integration.
- Integration with real backup providers.
- Automated monitoring schedules.
- Cloud deployment.
- Automated testing.

## Project Scope

BackupMonitor is an educational prototype.
Backup operations and statuses are simulated.
The application does not execute real data backups.

## Author

Henrique Takahashi

Computer Science Student

2026