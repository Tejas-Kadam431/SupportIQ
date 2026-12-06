# Render demo recovery

The first section is the current live state. Later recovery sections retain earlier checkpoints and their then-outstanding limitations.

## Assignment release, December 6, 2026

Runtime implementation 90b2048 is live on both the API and client. API deployment dep-dcahs55g1s2s73b65cd0 applied only the additive migration 20261206000000_customer_ticket_management, reported all migrations applied successfully, and started the API and embedded worker normally. Client deployment dep-dcahpertqb8s7382urb0 completed successfully. No seed, reset, destructive schema operation, service replacement, credential change or paid upgrade ran.

The saved API start command now begins with SUPPORTIQ_REGISTRATION_ORG_SLUG=acmecloud-support, followed by the previously deployed Gemini embedding and embedded-worker settings. New users join that existing workspace as CUSTOMER; existing users and memberships remain unchanged. The migration-only build command is unchanged. API automatic deploys remain Off; the client follows main.

Before release, a verified file backup and non-content fingerprints were stored outside Git. After release, all captured values matched for the 21 original tickets, five published document identities/current publication pointers and five original memberships. This is scoped preservation evidence, not a full database backup or a claim that every table was independently compared.

Live verification: two synthetic registrations were CUSTOMER even when a request supplied ADMIN. Customers saw no existing tickets and could not access another creator ticket. Create/edit/delete passed; stale edits, non-owner mutations and non-OPEN mutations were denied. Staff status changes and demo write guards passed. Both synthetic tickets were soft-deleted through their creator accounts; two synthetic verification accounts/memberships remain, without printing or committing credentials. All verification sessions logged out. Final readiness was 200 with database, Redis and storage ready. Original record fingerprints matched again after the workflow.

GitHub CI for 90b2048 passed API units, the full service-backed integration step, client tests, lint and both builds; four critical browser workflows passed. Its fifth workflow used an obsolete assumption that CUSTOMER login lands on /dashboard. The helper now asserts /tickets for that customer, retaining the exact staff dashboard assertion and all access-denial checks. Product runtime code is unchanged by this test correction.


## Worker and semantic-search completion, November 23, 2026

Commit 15f94bd is deployed. The existing free Render API now runs the same ingestion worker/outbox/reconciler in opt-in embedded mode, with concurrency one and embedding batch one. No paid worker/service was added. Current start command:

```sh
EMBEDDING_PROVIDER=gemini GEMINI_EMBEDDING_MODEL=gemini-embedding-001 SUPPORTIQ_EMBEDDED_WORKER=true INGESTION_WORKER_CONCURRENCY=1 INGESTION_EMBEDDING_BATCH=1 node apps/api/dist/src/server.js
```

Direct Node startup avoids downloading pnpm on each runtime start. API and worker share the free instance's resources and sleep together when Render becomes idle. Durable outbox/lease recovery remains in place; this is a demo deployment, not an always-on dedicated worker. Production defaults still permit separate API and worker processes.

Google AI Studio displayed the SupportIQ project as Free tier with billing not set up. A private identifier comparison matched Render's configured Gemini key to that project; no secret was printed. Gemini 1536-dimensional normalized embeddings are now active, with provider-qualified model identity preserved in ingestion, version and replay records. No OpenAI provider was configured or billed for these checks.

Observed live validation:

- Actual private S3 upload, worker processing to READY, explicit publication and lexical retrieval passed in an isolated synthetic owner/workspace.
- A separate synthetic semantic fixture reached READY with one embedded chunk; published retrieval reported semanticStatus=OK, lexicalStatus=OK and missingEmbeddings=0.
- All five published AcmeCloud demo documents were rebuilt through the existing admin/version APIs as explicitly derived synthetic snapshots. Each new version processed and was explicitly published with its expected prior publication ID. Old versions remain in history; published chunks, prior AI runs and evaluations were not relabeled or overwritten. Current demo retrieval reports semanticStatus=OK, lexicalStatus=OK, five semantic candidates and zero missing embeddings.
- A seeded cancellation ticket produced a Gemini ANSWER_SUPPORTED suggestion with source context. Message IDs before/after were identical: generation did not send a customer message.
- Readiness returned 200 with database, Redis and storage ready. All 239 API unit tests and the API build passed. The local Docker Linux engine was unavailable, so the all-services integration suite was not rerun or claimed green. The live tests establish vector writes/search in this deployment's supportiq schema; the older Stage J custom-schema probe remains historical evidence, not the current live result.

The owner created supportiq-render-final and privately saved both credentials in Render. A private comparison confirmed the saved access ID matches that final key. Manual deployment dep-dc243c142hec738uiqs0 of e4a4712 applied the saved environment; the new process returned liveness/readiness 200 with database, Redis and storage ready. An actual private upload reached READY with one embedded chunk, was explicitly published, and returned semanticStatus=OK, lexicalStatus=OK and missingEmbeddings=0. Its verification session logged out. Storage-key rotation is complete: the owner revoked obsolete supportiq-render and unused supportiq-render-2026-11. After reloading Supabase, the S3 credential list showed only supportiq-render-final. A subsequent live readiness check returned 200 with database, Redis and storage ready, verifying continued private storage access after revocation. No secrets are committed here. The old Render database records remain unrecovered; current demo data is synthetic.

Render's free supportiq-redis instance was changed from allkeys-lru to noeviction after the upload checks completed, retaining the Free plan and persistence Off. The saved policy and Available state were observed. Readiness remained 200, and another isolated real upload completed worker processing, publication and semantic/lexical retrieval with zero missing embeddings after the change; logout returned 200. The free service still has no disk persistence: noeviction prevents memory-pressure eviction, not loss of volatile queue state on restart. Durable processing intent and attempt history remain in PostgreSQL. See ingestion-operations.md for the queue policy and hosting limitations.

## Verified recovery, November 23, 2026

The expired Render PostgreSQL service is absent. Supabase storage was unavailable while the original supportiq-storage project was paused; the owner restored that project, restoring private storage connectivity. The owner reset the Supabase PostgreSQL password and entered it directly into Render. No new paid service was created.

The API now uses PostgreSQL in the existing Supabase project through its session pooler on port 5432, TLS required, connection_limit=3, and a dedicated supportiq schema. Keeping application tables outside public avoids exposing them through the default public Data API schema. No Data API schema exposure or permissions were broadened. Existing storage-managed schemas were retained.

Controlled recovery deployment dep-dc2369e8bjmc73b6kmg0 uses the same application commit as the previous live API, b04ac855f11c4cbd5a66ee323b3d242ee533b356. GitHub main has since advanced to 79bb000 with documentation/README changes only; those were not overwritten. All thirteen existing migrations applied successfully, then the guarded empty-application-database seed completed. The opt-in used the exact database name postgres; application-model counts gate provisioning and no reset/delete ran. Twenty-one synthetic demo tickets were restored. This is fresh demo data, not recovery of the deleted Render database's previous records.

The temporary seed command was removed and the normal migration-only build command below was verified saved. API automatic deploys remain Off. Future builds must not repeat first-time seeding.

Live checks: liveness/readiness 200; database, Redis and storage ready; demo login/me/organizations/dashboard/tickets/knowledge documents 200; knowledge search 200 with two lexical results; demo ticket writes denied 403. Refresh rotation returned 200 and consumed-cookie replay 401; logout returned 200 and subsequent refresh 401. The live frontend Try Demo Account button reached the seeded dashboard successfully. One synthetic verification account registered with 201 and logged in/out with 200; random credentials were not printed or committed.

Knowledge search reports DEGRADED with semanticStatus=NOT_CONFIGURED and lexicalStatus=OK. Semantic embeddings are not configured. The earlier custom-schema pgvector limitation in the Stage J record remains relevant: this recovery establishes migrations, auth, dashboard and lexical retrieval in supportiq, not a validated semantic/vector upload pipeline. No ingestion worker was added, and uploads/background processing remain outside this recovery. Supabase inactivity pausing and Render cold starts still apply. The previously recorded S3 key replacement remains outstanding; resetting the database password does not rotate the S3 key.

## Verified recovery, October 2, 2026

The original login HTTP 500 was a database/deployment outage: Prisma P1001 reported an unreachable retired PostgreSQL host. No previous database data has been recovered.

With owner approval, a replacement free PostgreSQL 16 database, `supportiq-db`, was created in Singapore. It expires **November 1, 2026**. An initial recovery deployment still encountered the old hostname because the masked environment editor had retained the previous value. DATABASE_URL was corrected and its saved hostname verified before retrying.

Commit `b04ac85` successfully deployed to the API. Existing migrations were applied to the new empty database and synthetic demo data was provisioned once using `SUPPORTIQ_PROVISION_EMPTY_DEMO=supportiq_3qlr`. This guarded mode counts every Prisma application model, refuses a nonempty database, and never resets/deletes data. The one-time provisioning command was removed immediately after success. The original destructive seed guard remains restricted to disposable local development/test databases.

## Private storage without R2 billing

Cloudflare R2 was not activated because the owner declined payment details. The owner created a Supabase Free project, `supportiq-storage`, and an S3 access key. Its private bucket `supportiq-knowledge` has public access disabled. Render uses:

| Variable | Value |
| --- | --- |
| KNOWLEDGE_STORAGE | s3 |
| S3_BUCKET | supportiq-knowledge |
| S3_REGION | ap-northeast-2 |
| S3_ENDPOINT | https://swsxnloizgcojdkxmair.storage.supabase.co/storage/v1/s3 |
| S3_FORCE_PATH_STYLE | true |
| AWS_ACCESS_KEY_ID | Secret stored only in Render |
| AWS_SECRET_ACCESS_KEY | Secret stored only in Render |

The one-time Supabase key screen appeared in browser-tool output. Treat that key as exposed within this chat: the owner must replace it and update Render, then revoke the old key. No credentials are committed here. The project is dedicated to SupportIQ because this S3 key has broad bucket access.

No ingestion worker exists in the Render workspace. New uploads cannot finish processing until a worker runs with the same database, Redis and storage configuration (`node dist/src/worker.js` from apps/api). Seeded knowledge remains inspectable. Readiness verifies storage connectivity, not the complete upload/processing path; immutable PutObject compatibility and end-to-end uploads remain unverified. Production storage/auth guards were not weakened.

## Saved release configuration

API build command:

```sh
corepack enable && pnpm install --frozen-lockfile && pnpm --dir apps/api db:generate && pnpm --dir apps/api build && pnpm --dir apps/api exec prisma migrate deploy
```

Start command: `pnpm --dir apps/api start`. No `prisma db push`, unconditional seed, or reset remains. Migration deploy runs as a controlled build step for the current single API service. API automatic deploys remain Off pending credential replacement; releases can be manually triggered. Do not add first-time seed provisioning to repeated builds/startup. If initial provisioning partially fails, inspect/recover the database without relaxing its empty check.

## Live verification

- `/health/live`: 200.
- `/health/ready`: 200; database, Redis and storage ready.
- Public demo login and authenticated `/me`: 200.
- Cookie refresh: 200; replay of consumed cookie: 401.
- Logout: 200; subsequent refresh: 401.
- One synthetic registration verification account: 201; its subsequent login/logout: 200. No organization was created for it. Random credentials were not printed or committed.
- Live frontend **Try Demo Account** reached the dashboard with 21 seeded tickets and Copilot analytics.

Free Render cold starts can still delay requests. The replacement database is temporary and requires migration/replacement before expiry. Storage key replacement and a worker remain outstanding; do not describe all deployment features as complete.

## Naming cleanup and code validation

The active branch is `supportiq-hardening`, PR #2 has a neutral title, and current tracked files contain no Codex naming. Historical merge messages and old snapshots remain in Git history. Ordinary commits do not erase them; removing them requires a separately reviewed history rewrite.

API TypeScript build and both seed safety tests passed. Client TypeScript, lint and production build passed; 31 client tests passed, followed by five focused authentication tests including outage recovery/retry. The retry test isolates form resolution for the direct demo action; schema normalization has separate coverage. Refreshed auth UI is recorded in `docs/screenshots/auth-refresh.png`.
