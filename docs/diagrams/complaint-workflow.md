# Complaint Workflow Diagrams

These diagrams follow the status constants and complaint routes implemented by
the server. The complaint routes are mounted under `/api/complaints`.
The use-case diagram is available in [`complaint-use-cases.puml`](./complaint-use-cases.puml).

## 1. Complaint workflow sequence

```mermaid
sequenceDiagram
    actor Student
    participant Frontend
    participant API
    database MongoDB
    actor Officer

    Student->>Frontend: Complete complaint form
    Frontend->>API: POST /api/complaints
    API->>MongoDB: Create Complaint with status Submitted
    API->>MongoDB: Insert StatusLog null to Submitted, changedBy Student

    opt Category has an active defaultHandler
        API->>MongoDB: Set assignedTo and status Acknowledged
        API->>MongoDB: Insert StatusLog Submitted to Acknowledged, changedBy System
    end

    API-->>Frontend: Return created complaint and current status
    Frontend-->>Student: Show reference code and complaint details

    opt No defaultHandler; manual assignment is needed
        Officer->>Frontend: Select an officer to assign
        Frontend->>API: PATCH /api/complaints/:id/assign with assigneeId
        API->>MongoDB: Set assignedTo and status Acknowledged
        API->>MongoDB: Insert StatusLog Submitted to Acknowledged, changedBy Officer
        API-->>Frontend: Return assigned complaint
    end

    Officer->>Frontend: Start work
    Frontend->>API: PATCH /api/complaints/:id/status with toStatus In Progress
    API->>MongoDB: Set status In Progress
    API->>MongoDB: Insert StatusLog Acknowledged to In Progress, changedBy Officer
    API-->>Frontend: Return updated complaint

    Officer->>Frontend: Resolve complaint and enter resolutionNotes
    Frontend->>API: PATCH /api/complaints/:id/status with toStatus Resolved
    API->>MongoDB: Set status Resolved and resolvedAt
    API->>MongoDB: Insert StatusLog In Progress to Resolved, changedBy Officer
    API-->>Frontend: Return resolved complaint
    Frontend-->>Student: Ask student to verify the resolution

    Student->>Frontend: Verify resolution
    Frontend->>API: POST /api/complaints/:id/verify
    API->>MongoDB: Set status Closed and closedAt
    API->>MongoDB: Insert StatusLog Resolved to Closed, changedBy Student
    API-->>Frontend: Return closed complaint

    Student->>Frontend: Submit rating and feedback
    Frontend->>API: POST /api/complaints/:id/feedback with rating and comment
    API->>MongoDB: Insert Feedback
    Note over API,MongoDB: Feedback does not change complaint status and does not create a StatusLog.
```

For categories with an active default handler, assignment and the
Submitted-to-Acknowledged transition happen during `POST /api/complaints`.
Otherwise, an officer or admin can use the manual assignment route. Status
updates and their `StatusLog` inserts are separate database operations.

## 2. Complaint lifecycle state diagram

```mermaid
stateDiagram-v2
    state "In Progress" as InProgress

    [*] --> Submitted: POST /api/complaints; StatusLog null to Submitted
    Submitted --> Acknowledged: PATCH /api/complaints/:id/assign; StatusLog
    Submitted --> Acknowledged: Default-handler assignment during POST; StatusLog
    Acknowledged --> InProgress: PATCH /api/complaints/:id/status; StatusLog
    InProgress --> Resolved: PATCH /api/complaints/:id/status; StatusLog
    Resolved --> Closed: POST /api/complaints/:id/verify; StatusLog
    Resolved --> InProgress: POST /api/complaints/:id/reopen; reason and increment reopenCount; StatusLog
    Resolved --> Closed: Hourly auto-close after AUTO_CLOSE_DAYS; system StatusLog
    Closed --> [*]
```

`AUTO_CLOSE_DAYS` defaults to 7. Feedback is submitted after Closed using
`POST /api/complaints/:id/feedback`; it is not a status transition.

## 3. Complaint activity diagram

```mermaid
flowchart LR
    subgraph Student["Student"]
        direction TB
        S1([Start]) --> S2[Complete complaint form]
        S3{Satisfied with resolution?}
        S4[Verify resolution]
        S5[Submit rating and feedback]
        S6[Provide reason to reopen]
    end

    subgraph Officer["Officer"]
        direction TB
        O1[Review unassigned complaint and select assignee]
        O2[Start investigation]
        O3[Complete work and enter resolution notes]
    end

    subgraph System["System"]
        direction TB
        Y1[Validate request and create Submitted complaint]
        Y2[Insert StatusLog null to Submitted]
        Y3{Category has active defaultHandler?}
        Y4[Auto-assign handler and set Acknowledged]
        Y5[Insert StatusLog Submitted to Acknowledged]
        Y6[Set status In Progress]
        Y7[Insert StatusLog Acknowledged to In Progress]
        Y8[Set status Resolved and resolvedAt]
        Y9[Insert StatusLog In Progress to Resolved]
        Y10[Set status Closed after student verification]
        Y11[Insert StatusLog Resolved to Closed]
        Y12[Save Feedback; no status change]
        Y13[Set status In Progress and increment reopenCount]
        Y14[Insert StatusLog Resolved to In Progress]
        Y15[Set assignedTo and status Acknowledged]
        Y16[Insert StatusLog Submitted to Acknowledged]
        Y17[Hourly auto-close scan]
        Y18{Resolved for AUTO_CLOSE_DAYS?}
        Y19[Set status Closed and closedAt]
        Y20[Insert system StatusLog Resolved to Closed]
    end

    subgraph Admin["Admin"]
        direction TB
        A1[Assign or reassign an officer if needed]
        A2[May perform permitted status transitions]
    end

    S2 -->|POST /api/complaints| Y1
    Y1 --> Y2 --> Y3

    Y3 -->|Yes| Y4 --> Y5
    Y3 -->|No; manual assignment| O1
    O1 -->|PATCH /api/complaints/:id/assign| Y15
    A1 -->|PATCH /api/complaints/:id/assign| Y15
    Y15 --> Y16

    Y5 --> O2
    Y16 --> O2
    O2 -->|PATCH /api/complaints/:id/status: In Progress| Y6
    A2 -->|PATCH /api/complaints/:id/status: In Progress| Y6
    Y6 --> Y7 --> O3
    O3 -->|PATCH /api/complaints/:id/status: Resolved| Y8
    A2 -->|PATCH /api/complaints/:id/status: Resolved| Y8
    Y8 --> Y9 --> S3

    S3 -->|Yes; POST /api/complaints/:id/verify| S4
    S4 --> Y10 --> Y11 --> S5
    S5 -->|POST /api/complaints/:id/feedback| Y12

    S3 -->|No; POST /api/complaints/:id/reopen| S6
    S6 --> Y13 --> Y14 --> O2

    Y8 --> Y17 --> Y18
    Y18 -->|Yes| Y19 --> Y20
    Y18 -->|No; wait for next hourly scan| Y17
```
