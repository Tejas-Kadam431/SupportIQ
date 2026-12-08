# SupportIQ

**SupportIQ** is an AI-powered, multi-tenant customer support SaaS project. Support teams can manage tickets, communicate with customers, search a knowledge base, and review AI-generated reply suggestions. Its distinctive feature is a closed feedback loop: weak or incorrect suggestions become traceable knowledge issues that can be corrected and checked against historical examples.

Built with **React, TypeScript, Node.js/Express, PostgreSQL/pgvector, Prisma, Redis/BullMQ, and Socket.IO**.

## Demo and screenshots

- **[Hosted demo on Render](https://supportiq-client.onrender.com/)** · [API health endpoint](https://supportiq-ns1i.onrender.com/health)
- **[Five-minute product walkthrough](docs/demo.md)** · [Local development](docs/local-development.md)

**Choose the account for the workflow you want to review:**

| Hosted account | Email | Password | What you can try |
|---|---|---|---|
| Read-only OWNER demo | `demo.owner@supportiq.app` | `password123` | Browse the staff dashboard, ticket queue, knowledge base and AI examples. Writes are disabled. |
| Interactive CUSTOMER reviewer | `reviewer.customer@example.com` | `SupportIQReview2026!` | Create tickets, send replies on your tickets, and edit or delete your own OPEN tickets. |

To try editing or deletion, log in with the CUSTOMER reviewer account, select
**Create Ticket**, submit a request, then open it and find **Manage your open
ticket → Edit ticket / Delete ticket**. Staff assignment and status changes are
staff-only actions.

The CUSTOMER login is a public, shared test account: use synthetic data only;
other visitors using it can see and change its tickets. For a separate customer
login, [create your own account](https://supportiq-client.onrender.com/register).
The hosted reviewer account is provisioned separately from local seed data.

> **Deployment verified December 6, 2026; reviewer access verified December 8, 2026:** The hosted API and client run the ticket-management implementation from 90b2048, including customer editing/deletion and CUSTOMER onboarding into the support workspace. The interactive CUSTOMER login was checked for ticket creation, editing, deletion and access restrictions. See [release verification](docs/render-demo-recovery.md). The OWNER demo remains read-only.

### Customer ticket details and ownership controls

![Customer open ticket with edit and delete controls](docs/screenshots/assignment-customer-desktop.png)

### Mobile ticket editing

<img src="docs/screenshots/assignment-customer-mobile.png" alt="Customer editing an open ticket on mobile" width="320" />

### Staff ticket queue, search and filters

![Live staff ticket queue with varied demo requests and search, status and priority filters](docs/screenshots/assignment-staff-queue.jpg)

The customer screenshots use synthetic local browser-test data. The staff queue screenshot shows the live read-only demo in the OWNER role, with 33 tickets and the new varied sample requests.

<details>
<summary>Additional AI and knowledge-management screenshots</summary>

### Ticket workflow and evidence-based AI suggestions

![SupportIQ ticket and evidence panel](docs/screenshots/stage-j-ticket-evidence.png)

### Versioned knowledge and publication history

![SupportIQ knowledge version history](docs/screenshots/stage-j-version-history.png)

### Knowledge Issues and historical verification

![SupportIQ Knowledge Issues and Reliability Lab](docs/screenshots/stage-j-reliability-lab.png)

</details>

[More screenshots and a guided demo](docs/demo.md). [Older UI screenshots](docs/screenshots/) are retained for project history.

## What the project demonstrates

- **Full-stack product development:** multi-tenant workspaces, ticket assignment/status, customer conversations, private staff notes, and dashboards.
- **Authentication and authorization:** JWT access tokens, cookie-based rotating refresh sessions, organization-scoped RBAC, and customer/staff isolation.
- **Evidence-first AI:** hybrid PostgreSQL full-text and vector retrieval; source-backed suggestions; explicit abstention on insufficient evidence; human review before messages are sent.
- **Reliable background work:** private object storage, document versioning, PostgreSQL outbox, Redis/BullMQ workers, retries, and recovery procedures.
- **Quality and validation:** feedback-driven Knowledge Issues, historical replay with guardrails, unit/integration/browser tests, and documented trade-offs.

## Why I built it

Support AI can produce plausible answers from weak or outdated knowledge. A useful system must explain its evidence, retain human decisions, and let a team check whether a knowledge change addressed earlier failures.

## The reliability loop

```mermaid
flowchart LR
  Ticket --> Evidence --> Copilot --> Human[Human decision]
  Human --> Signal[Failure signal] --> Issue[Knowledge Issue]
  Issue --> Version[Versioned fix] --> Replay[Historical replay] --> Verification
```

- Organization-scoped PostgreSQL FTS and pgvector retrieval merge rankings with Reciprocal Rank Fusion. Deterministic evidence policy can abstain before generation.
- Humans explicitly accept, edit or reject a Copilot Run. AI and replay never automatically send customer messages.
- Immutable knowledge versions preserve evidence behind historical runs while replacements prepare separately from the publication.
- Qualifying failures become Knowledge Issues. Source Health distinguishes exposure from attributed failure; rejection alone does not prove a document is wrong.
- Reliability Lab compares historical cases with candidate knowledge and successful guardrails before an issue becomes VERIFIED.
- Object storage, a transactional outbox, BullMQ, processing leases and recovery scans support ingestion through interruptions and duplicate delivery.

## Architecture

```mermaid
flowchart LR
  Client[React client] --> API[Express / Socket.IO]
  API --> PG[(PostgreSQL / pgvector)]
  API --> Storage[(Private object storage)]
  Worker[Ingestion worker] --> PG
  Worker --> Redis[(Redis / BullMQ)]
  Worker --> Storage
  API --> AI[Optional AI providers]
  Worker --> AI
```

API and worker share a modular codebase but run separately. Queue delivery is at least once; database checks fence duplicate and stale work. Read the [architecture](docs/architecture.md), [concurrency boundaries](docs/concurrency.md) and [ten ADRs](docs/adr/README.md).

## Reliability Lab example

The synthetic annual-refund scenario shows six historical failures, a candidate comparison, a published correction, and ten guardrails. Its completed verification reports 6/6 historical failures improved and 10/10 guardrails preserved. These are seeded outcomes, not production accuracy. VERIFIED applies to captured cases and configuration, not all future behavior. See [evaluation methodology](docs/ai-evaluation.md).

## Security and tenancy

Current organization membership and customer ownership control ticket access. Customers cannot access internal notes, staff analytics or private KB administration. Socket delivery rechecks authorization and token expiry. Refresh tokens travel only in cookies; single-use rotation and reuse detection revoke the affected session family. Critical writes use locks and current membership checks. See [claim evidence](docs/readme-claims.md) and the [threat model](docs/threat-model.md) for residual risks.

## Stack and local setup

React, TypeScript, Redux Toolkit Query, Express, Prisma, PostgreSQL/pgvector, Redis/BullMQ, Socket.IO, S3-compatible storage, Jest, Vitest and Playwright. Optional model providers support generation and embeddings; provider-free operation supports lexical retrieval, deterministic gating and a template fallback.

Use Node 22 and pnpm 10. Install with `pnpm install --frozen-lockfile`, configure the per-application environment templates, start isolated Compose services, run `prisma migrate deploy`, and explicitly opt into a disposable demo seed. Start API, worker and client separately. Follow [local development](docs/local-development.md); the seed guard rejects production and remote resets.

## Tests, deployment and demo

[Testing](docs/testing.md) covers policy units, real PostgreSQL/pgvector, Redis/BullMQ, private S3-compatible storage, client interactions and five browser workflows. Live paid providers are excluded from deterministic CI. Client ESLint is configured and checked; API lint remains an explicit placeholder. Typecheck/build success is not an API lint pass.

[Deployment readiness](docs/deployment.md) covers runtime separation, migrations, HTTPS, cookies, origins, storage and release checks. [Ingestion operations](docs/ingestion-operations.md) covers recovery. The hosted API uses manual releases; the client follows main.

Follow the [five-minute demo](docs/demo.md). The read-only demo identity is intentionally public in seeded environments; mutable staff fixtures belong only in disposable local demonstrations. The Render deployment and customer workflow were verified on December 6, 2026; free services can still sleep or pause after inactivity.

## Engineering and learning

- [Authoritative engineering record](docs/repository-reconciliation.md)
- [Final audit](docs/stage-j-audit.md)
- [AI evaluation](docs/ai-evaluation.md), [threat model](docs/threat-model.md) and [ADRs](docs/adr/README.md)
- [Known limitations](docs/known-limitations.md)
- [Interview preparation](docs/interview/README.md)

Multiple API instances require a shared Socket.IO adapter. Uploads have validation and resource bounds but no malware scanner. Synthetic fixtures and human feedback cannot establish universal AI accuracy.

## Customer onboarding and demo access

To configure a shared support workspace, follow the local setup and guarded disposable seed, apply migrations with `pnpm --dir apps/api exec prisma migrate deploy`, and set `SUPPORTIQ_REGISTRATION_ORG_SLUG=acmecloud-support` in the API environment before starting it. Newly registered users automatically join that existing workspace as CUSTOMER; no client-supplied role is accepted. A missing configured workspace refuses registration without leaving a partially enrolled user. Leave the variable unset to preserve the original SaaS signup behavior. Existing users and memberships are not changed.

Seeded administrator for disposable reviewer environments: `priya.admin@supportiq.app` / `password123`. The public `demo.owner@supportiq.app` account stays read-only. For the hosted customer workflow, use the interactive CUSTOMER credentials at the top of this README or register a separate account. CUSTOMER dashboard entry opens the personal ticket list; staff retain organization analytics. Customers can edit title, description and priority or confirm deletion only on their own OPEN tickets. Requests carry the last observed update timestamp; a concurrent change requires refresh. Deleted tickets disappear from active lists/details and realtime access. Deletion retains audit, messages and historical AI records rather than erasing evidence; there is no restore UI. Staff status and assignment workflows remain unchanged.

Workflow screenshots: [customer ticket workflow](docs/screenshots/assignment-customer-desktop.png), [mobile editing](docs/screenshots/assignment-customer-mobile.png), [staff ticket queue](docs/screenshots/assignment-staff-queue.jpg). The customer screenshots were captured from the new real-browser acceptance test with synthetic local data; the staff queue screenshot was captured from the live read-only OWNER demo. The hosted demo has the additive migration and CUSTOMER onboarding setting applied. New installations still need migration deploy and the documented workspace setup. Free hosting can sleep/pause; optional AI/storage dependencies are documented in the deployment guide.

## AI assistance

AI tools assisted with implementation, debugging, automated testing, deployment configuration, and documentation. They also provided technical guidance on areas such as background job processing and recovery. Validation results and known limitations are documented in the repository.
