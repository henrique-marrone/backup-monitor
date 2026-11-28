# BackupMonitor — Cloud Deployment

## 1. Cloud Provider

Amazon Web Services (AWS).

## 2. Initial Deployment

The initial deployment would use an Amazon EC2 instance
running Ubuntu, Docker and Docker Compose.

All three application services would run in isolated
containers.

```mermaid
flowchart TD
    U["Users"] --> I["Internet / HTTPS"]

    subgraph AWS["AWS Cloud"]
        I --> EC2["Amazon EC2 - Ubuntu"]

        subgraph Containers["Docker Compose"]
            F["React + Nginx"]
            A["FastAPI REST API"]
            W["Worker Service"]
            D[("SQLite")]
        end

        EC2 --> F
        F --> A
        A --> W
        A --> D
        D --> EBS[("Amazon EBS")]
    end
```

## 3. Cloud Services

| Service | Purpose |
|---|---|
| Amazon EC2 | Application hosting |
| Amazon EBS | Persistent storage |
| Amazon VPC | Network isolation |
| Amazon CloudWatch | Logs and infrastructure monitoring |
| AWS Security Groups | Network access control |

## 4. User Access

Users would access the application through a public
domain using HTTPS.

Only the frontend would be publicly accessible.
The API and Worker would communicate through an
internal network.

## 5. Cloud Computing Benefits

- Remote access.
- Infrastructure flexibility.
- Resource scalability.
- Centralized monitoring.
- Persistent storage.
- Reduced physical infrastructure requirements.
- Automated infrastructure management.

## 6. Future Scalability

As the number of users increases, the architecture
could evolve to:

- Amazon ECS with AWS Fargate for container orchestration.
- Application Load Balancer for request distribution.
- Amazon RDS with PostgreSQL for centralized persistence.
- Amazon SQS for asynchronous job processing.
- Multiple Worker instances for concurrent workloads.
- Amazon CloudWatch for centralized observability.

```mermaid
flowchart TD
    U["Users"] --> LB["Application Load Balancer"]

    subgraph AWS["Scalable AWS Architecture"]
        LB --> F["Frontend"]
        F --> A1["API Instance 1"]
        F --> A2["API Instance 2"]

        A1 --> RDS[("Amazon RDS PostgreSQL")]
        A2 --> RDS

        A1 --> Q["Amazon SQS"]
        A2 --> Q

        Q --> W1["Worker 1"]
        Q --> W2["Worker 2"]
        Q --> W3["Worker 3"]
    end
```

## 7. Deployment Status

The current application runs locally using Docker Compose.

The AWS architecture represents a proposed cloud deployment
and future scalability strategy.

No paid cloud resources have been provisioned.