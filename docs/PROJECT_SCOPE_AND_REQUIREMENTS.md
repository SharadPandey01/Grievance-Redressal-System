# Project Scope and Functional Requirements

## 2. Project Scope

This section defines the features included in the current implementation, the
specified exclusions, and the assumptions and constraints relevant to the
project.

### 2.1 Features Included

The implemented scope covers the following confirmed features:

- Complaint submission with category and priority selection, input validation,
  and a human-readable reference code.
- Priority-based SLA due dates, anonymous complaint submission, and supporting
  file uploads subject to configured limits.
- Complainant complaint search, filtering, sorting, and status summary cards.
- Complaint workflow actions for status progression, resolution verification,
  reopening, and feedback after closure.
- Officer queues for complaints assigned to the officer and unassigned
  complaints in the officer's department, overdue complaint flags and
  filtering, and role-aware complaint access.
- Administrator analytics for complaint totals, resolution time, ratings,
  reopen rate, status/category/department/priority distributions, and a
  six-month trend.
- A profile page for viewing account details.

The current officer queue supports assigned-to-me and unassigned-department
views. FR-25 is retained in Section 4.1 as the stated requirement for an All
Department view.

### 2.2 Features Excluded

The following features are excluded from the project scope:

- Email and SMS notifications.
- Machine-learning-based complaint categorization.
- Multi-campus and multi-institution operation.

### 2.3 Assumptions and Constraints

| ID | Type | Assumption or constraint |
|---|---|---|
| A-01 | Assumption | A valid authenticated account is available for each user accessing protected system functions. |
| A-02 | Assumption | Officer and category department values are maintained consistently for department-scoped queues and complaint access. |
| C-01 | Constraint | The application requires a reachable MongoDB instance configured through `MONGODB_URI`. |
| C-02 | Constraint | SLA targets are fixed by priority: Low—7 days, Medium—5 days, and High—2 days. |
| C-03 | Constraint | Complaint uploads are limited to three files and 5 MB per file. The server applies MIME-type checks; extension validation is also performed by the client. |

## 4.1 Functional Requirements

| ID | Functional requirement | Priority |
|---|---|---|
| FR-16 | The system shall compute an SLA due date from the selected priority (Low: 7 days, Medium: 5 days, High: 2 days) and display it to the user. | Should |
| FR-17 | The system shall allow a complainant to submit a complaint anonymously, concealing their name and email from officers and administrators. | Could |
| FR-18 | The system shall accept up to three attachments per complaint (JPG, PNG or PDF, maximum 5 MB each) and reject other files. | Could |
| FR-19 | The system shall validate complaint input: title of 5 to 120 characters and description of 20 to 2,000 characters. | Must |
| FR-20 | The system shall allow complainants to search, filter by category and priority, and sort their complaints. | Should |
| FR-21 | The system shall display status-wise complaint counts and summary cards on the complainant dashboard. | Should |
| FR-22 | The system shall generate human-readable complaint reference codes in the format GRV-YYYY-NNNN. | Must |
| FR-23 | The complainant shall be able to verify a resolved complaint (moving it to Closed) or reject the resolution (reopening it). | Must |
| FR-24 | The system shall allow feedback only for complaints that have reached Closed status. | Should |
| FR-25 | The system shall provide officers with Assigned to me, Unassigned (department), and All Department queue views. | Must |
| FR-26 | The system shall flag complaints past their SLA due date as overdue and allow officers to filter overdue complaints. | Should |
| FR-27 | The system shall restrict access so that users can view only their own complaints and officers only their department's complaints. | Must |
| FR-28 | The system shall reject status transitions that violate the defined workflow. | Must |
| FR-29 | The administrator dashboard shall display total, active, and overdue complaints, average resolution time, average rating, and reopen rate. | Could |
| FR-30 | The administrator dashboard shall display complaint distribution by status, category, department, and priority, along with a six-month trend. | Could |
| FR-31 | The system shall provide a profile page where users can view their account details. | Should |
