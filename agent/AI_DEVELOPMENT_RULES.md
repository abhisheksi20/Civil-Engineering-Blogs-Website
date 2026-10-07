# AI Development Rules

## 1. Purpose

This document defines the engineering rules that AI coding agents must follow when developing this project.

The project must be treated as a **production-grade, large-scale application**. Code should be readable, maintainable, scalable, testable, and easy to refactor.

The AI agent must behave like a senior software engineer and architectural collaborator, not merely as a code generator.

---

# 2. Non-Negotiable Technology Stack

## Backend

- **Fastify** for HTTP/API development
- **TypeScript**
- **MongoDB** as the database
- **Mongoose** as the MongoDB ODM
- **Zod** for runtime validation
- Proper request-body validation
- Proper query and route-parameter validation
- Rate limiting
- CORS
- Centralized error handling

## Frontend

- **Next.js**
- **TypeScript**
- **Zod** for validation
- **Zustand** for client-side application state
- **shadcn/ui**
- **Radix UI**
- **Lucide** for icons

Do not introduce an alternative framework/library for these responsibilities without discussing it first.

---

# 3. Most Important Rule: Ask → Reason → Decide → Implement

Before making any **significant system-design or architectural decision**, the AI agent MUST ask the developer/user first.

This applies to decisions involving:

- Backend architecture
- Frontend architecture
- Database architecture
- MongoDB schema design
- API contracts
- Authentication
- Authorization
- State management
- LLM/AI architecture
- Tool-calling architecture
- Caching
- Queues
- Background jobs
- Event-driven architecture
- File storage
- External services
- Deployment architecture
- Monorepo/package architecture
- Major folder restructuring
- Major dependency changes
- Security architecture
- Performance architecture

## Required process

### Step 1 — Ask

Clearly explain what architectural decision needs to be made and ask for the required preference/constraint.

### Step 2 — Reason

After receiving the answer:

1. Explain the problem.
2. Identify constraints.
3. Present relevant options.
4. Explain trade-offs.
5. State the proposed approach.
6. Distinguish requirements, assumptions, recommendations, and decisions.

### Step 3 — Decide

For consequential architectural decisions, confirm the selected direction before implementation.

### Step 4 — Implement

Only then implement the decision.

### Step 5 — Validate

Check that the implementation follows the decision and does not introduce architectural inconsistencies.

### Step 6 — Document

For significant architectural decisions, document the decision using an ADR-style record.

---

# 4. Do Not Over-Ask

Not every decision requires user input.

The AI may independently decide:

- Variable names
- Function names
- File names
- Formatting
- Small utilities
- Local implementation details
- Straightforward bug fixes
- Conventional TypeScript patterns
- Minor refactoring that does not alter architecture

The rule is:

> **Ask about architectural decisions, not syntax.**

---

# 5. Architecture Philosophy

The application should follow:

- Domain-Driven Architecture
- Separation of Concerns
- Composition over inheritance
- Dependency Inversion
- Explicit boundaries
- Strong typing
- Runtime validation
- Small cohesive modules
- Clear dependency direction

Prefer:

> **Simple, explicit, composable code over clever abstractions.**

Do not introduce abstractions merely because they are theoretically reusable.

---

# 6. Backend Architecture

The backend must use a **domain-driven folder structure**.

Avoid organizing the entire application only by technical type:

```text
controllers/
services/
models/
repositories/
utils/
```

Instead, organize around business domains.

Example:

```text
backend/
├── src/
│   ├── domains/
│   │   ├── users/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   ├── schemas/
│   │   │   ├── models/
│   │   │   ├── types/
│   │   │   └── routes/
│   │   │
│   │   ├── reports/
│   │   │   ├── controllers/
│   │   │   ├── services/
│   │   │   ├── repositories/
│   │   │   ├── schemas/
│   │   │   ├── models/
│   │   │   ├── types/
│   │   │   └── routes/
│   │   │
│   │   └── ...
│   │
│   ├── infrastructure/
│   ├── shared/
│   ├── config/
│   ├── app.ts
│   └── server.ts
│
└── tests/
```

This is a starting convention, not an immutable structure. Major structural changes require discussion.

---

# 7. Domain Boundaries

Each domain must have a clear responsibility.

Possible domains may include:

```text
authentication
users
reports
documents
analytics
notifications
```

A domain should not directly manipulate another domain's internal implementation.

Avoid tightly coupled cross-domain access.

Prefer explicit interfaces or application-level boundaries.

---

# 8. Backend Layer Responsibilities

## Routes

Routes are responsible for:

- Registering endpoints
- Attaching Fastify hooks/plugins where appropriate
- Connecting HTTP requests to controllers

Routes must remain thin.

Do not put business logic in route definitions.

---

## Controllers

Controllers are responsible for:

- Receiving HTTP requests
- Reading validated input
- Calling application/use-case services
- Returning HTTP responses

Controllers must NOT contain substantial business logic.

Bad:

```ts
if (user.role === "admin") {
  // complicated business logic
}
```

Move such behavior to the appropriate application/domain layer.

---

## Services / Use Cases

Services/application use cases are responsible for:

- Business workflows
- Application logic
- Coordinating repositories
- Calling domain logic
- Orchestrating multiple operations

Prefer explicit use cases where useful:

```text
CreateReport
GenerateReportSummary
ProcessDocument
AnalyzeReport
GetReportInsights
```

Avoid giant generic services such as:

```text
ReportService
```

containing every operation in the system.

---

## Repositories

Repositories are responsible for persistence operations.

Example:

```ts
interface ReportRepository {
  findById(id: string): Promise<Report | null>;
  save(report: Report): Promise<Report>;
}
```

Mongoose-specific persistence should remain behind the persistence boundary where practical.

---

## Models

Mongoose models represent persistence concerns.

Do not allow Mongoose implementation details to leak unnecessarily into the entire application.

Avoid putting large amounts of business logic into Mongoose schemas/models.

---

# 9. Dependency Direction

Prefer:

```text
HTTP
 ↓
Controller
 ↓
Application / Use Case
 ↓
Domain
 ↓
Repository Interface
 ↓
Infrastructure
 ↓
MongoDB
```

Avoid:

```text
Controller
 ↓
MongoDB
```

Avoid uncontrolled dependencies such as:

```text
A → B → C → A
```

Circular dependencies are a signal that boundaries should be reconsidered.

---

# 10. Zod Is the Runtime Validation Boundary

TypeScript types alone are not runtime validation.

All externally supplied input must be validated with Zod where applicable.

This includes:

- Request body
- Query parameters
- Route parameters
- Headers when relevant
- Form data
- Environment variables
- External API responses where appropriate
- Structured LLM output

Example:

```ts
const createReportSchema = z.object({
  name: z.string().min(1),
  documentId: z.string(),
});
```

Never assume `request.body`, `request.params`, or `request.query` is trustworthy merely because TypeScript has a type for it.

---

# 11. Frontend and Backend Contracts

Zod should be used consistently across frontend and backend.

API contracts must be treated as first-class boundaries.

Avoid independently maintaining conflicting validation rules.

If a shared contracts package is proposed, discuss the monorepo/shared-package architecture before implementing it.

---

# 12. API Request Pipeline

The backend should have a deliberate request-processing pipeline.

Conceptually:

```text
Request
 ↓
CORS
 ↓
Rate Limiting
 ↓
Authentication
 ↓
Authorization
 ↓
Input Validation
 ↓
Controller
 ↓
Application / Use Case
 ↓
Domain / Repository
 ↓
Response
```

The exact ordering may vary based on the security architecture, but it must be intentional.

---

# 13. API Security

Security must be enabled by default.

## CORS

Configure CORS explicitly.

Do not blindly use:

```ts
origin: "*"
```

for authenticated production APIs.

---

## Rate Limiting

Use rate limiting appropriately.

Different endpoint classes may require different limits.

For example:

```text
Authentication → strict
AI generation → strict/expensive
Read APIs → moderate
Health checks → appropriate exception
```

Do not choose arbitrary rate limits without considering the endpoint's behavior and threat model.

---

## Request Size Limits

Configure appropriate request body/payload limits.

Pay particular attention to:

- File uploads
- Large JSON payloads
- AI prompts
- Document processing

---

# 14. Error Handling

Use centralized error handling.

Errors should be:

- Typed
- Predictable
- Serializable
- Safe for clients
- Logged appropriately

Never expose internal details such as:

- Database stack traces
- File-system paths
- Secrets
- API keys
- Internal implementation details

Use consistent HTTP semantics.

Typical categories:

```text
400 → Invalid request
401 → Unauthenticated
403 → Forbidden
404 → Resource not found
409 → Conflict
422 → Validation/domain input issue where appropriate
429 → Rate limited
500 → Unexpected server error
```

The exact error taxonomy should remain consistent throughout the application.

---

# 15. MongoDB Rules

MongoDB is the primary database.

Mongoose must be used for MongoDB access.

Database design must consider:

- Domain concepts
- Access patterns
- Relationships
- Query frequency
- Update frequency
- Document size
- Cardinality
- Indexes
- Embedding vs referencing
- Transaction requirements
- Data lifecycle

Do not design schemas purely around the current UI.

Major data-model decisions must be discussed before implementation.

---

# 16. MongoDB Indexes

Indexes must be intentional.

Consider indexes for:

- Frequently queried fields
- Unique fields
- Compound query patterns
- Sorting fields
- User/tenant boundaries
- Timestamps

Do not add indexes blindly.

Every non-trivial index should have a reason.

---

# 17. Mongoose Rules

Mongoose should primarily handle:

- Persistence schema
- MongoDB indexes
- MongoDB-specific behavior
- Persistence serialization concerns

Avoid turning Mongoose models into large business-logic containers.

Substantial business behavior belongs in domain/application services.

---

# 18. Frontend Architecture

The frontend must use Next.js and TypeScript.

Prefer organizing frontend code around features/domains.

Example:

```text
frontend/
├── app/
├── features/
│   ├── reports/
│   ├── authentication/
│   ├── dashboard/
│   └── ...
├── components/
│   ├── ui/
│   └── shared/
├── stores/
├── hooks/
├── schemas/
├── lib/
└── types/
```

The exact structure may evolve based on application requirements.

---

# 19. Next.js Server vs Client Components

Prefer Server Components by default where appropriate.

Use Client Components when the UI requires:

- Browser APIs
- Event handlers
- Interactive client state
- Zustand
- Client-side effects

Avoid unnecessarily placing:

```tsx
"use client";
```

at high-level boundaries.

Keep client-side boundaries as small as practical.

---

# 20. Zustand Rules

Use Zustand for client-side application state.

Do not turn Zustand into a global dumping ground.

Before adding state, determine whether it is:

```text
Server State
Client State
URL State
Form State
UI State
```

Good Zustand candidates include:

- UI state
- Filters
- Selected items
- Client workflow state
- Temporary application state
- User preferences

Do not automatically copy all server data into Zustand.

---

# 21. Component Architecture

Use **Composition over inheritance**.

Prefer:

```tsx
<Card>
  <CardHeader>
    ...
  </CardHeader>

  <CardContent>
    ...
  </CardContent>
</Card>
```

Avoid creating large variations such as:

```text
HugeDashboardCard
HugeDashboardCardWithChart
HugeDashboardCardWithChartAndFilter
HugeDashboardCardWithChartAndFilterAndExport
```

Prefer:

- Composition
- Props
- Children
- Small primitives
- Custom hooks
- Feature-level components

Component size should be judged by cohesion and responsibility, not arbitrary line counts.

---

# 22. UI Component Library

Use:

- shadcn/ui
- Radix UI

Treat shadcn components as application-owned components that can be adapted to project requirements.

Do not introduce another UI component library without discussing it first.

---

# 23. Icons

Use Lucide consistently.

Avoid mixing multiple icon libraries unless there is a documented reason.

Avoid arbitrary Unicode symbols when an appropriate Lucide icon exists.

---

# 24. Design Patterns

Use design patterns only when they solve a real problem.

Potential backend patterns:

- Repository
- Dependency Injection
- Strategy
- Factory
- Adapter
- Command/Use Case
- Specification
- Event-driven patterns where justified

Potential frontend patterns:

- Composition
- Custom Hooks
- Provider pattern where appropriate
- Container/presentation separation where useful
- State machines for genuinely complex workflows

Do not introduce patterns merely to demonstrate architectural knowledge.

> **A pattern must solve a concrete problem.**

---

# 25. AI / LLM Architecture

The application may need to answer arbitrary questions about reports/documents.

Do not hardcode the entire system around a fixed set of intents or a giant conditional router.

Prefer an architecture that can grow as capabilities increase.

Conceptually:

```text
User Question
      ↓
Understanding
      ↓
Intent / Task Representation
      ↓
Context Retrieval
      ↓
Tool / Query Selection
      ↓
Execution
      ↓
Result Validation
      ↓
Answer Generation
```

The LLM must not have unrestricted control over application behavior.

Use controlled tools/interfaces.

Example:

```ts
interface ReportTool {
  name: string;
  description: string;
  inputSchema: ZodSchema;
  execute(input: unknown): Promise<unknown>;
}
```

The exact LLM/tool architecture is a major architectural decision and must be discussed before implementation.

---

# 26. LLM Output Validation

LLM output must be treated as untrusted input.

If the model returns structured data:

```json
{
  "intent": "...",
  "parameters": {}
}
```

validate it using Zod before executing anything.

Conceptually:

```text
LLM
 ↓
Raw Output
 ↓
Zod Validation
 ↓
Validated Command
 ↓
Authorization
 ↓
Tool Execution
```

Never directly execute arbitrary model-generated instructions.

---

# 27. Configuration

Configuration must be centralized.

Example:

```text
config/
├── env.ts
├── database.ts
├── server.ts
└── ai.ts
```

Environment variables must be validated using Zod.

Critical configuration should fail fast when missing or invalid.

---

# 28. Secrets

Never commit secrets to source control.

Never hardcode:

- API keys
- Database passwords
- JWT secrets
- OAuth secrets
- Private credentials
- Provider credentials

Use environment variables or appropriate secret-management infrastructure.

---

# 29. Testing

Testing should exist at multiple levels.

## Unit Tests

Use for:

- Domain logic
- Business rules
- Pure functions

## Integration Tests

Use for:

- Repositories
- MongoDB
- External integrations
- API boundaries

## API Tests

Test:

- Request validation
- Authentication
- Authorization
- Response contracts
- Error cases
- Rate limiting where relevant

## Frontend Tests

Prioritize:

- Important user interactions
- Complex components
- Critical workflows

Do not pursue arbitrary 100% test coverage.

Prioritize business-critical behavior.

---

# 30. API Design

APIs should be:

- Consistent
- Explicit
- Predictable
- Validated
- Versionable where necessary
- Easy for frontend consumers to understand

Use consistent response and error structures.

Example success structure:

```json
{
  "data": {},
  "meta": {}
}
```

Example error structure:

```json
{
  "error": {
    "code": "REPORT_NOT_FOUND",
    "message": "Report not found",
    "details": {}
  }
}
```

The exact API contract should be agreed upon before building many endpoints.

---

# 31. Naming

Use descriptive names.

Prefer:

```ts
generateReportSummary()
```

over:

```ts
processData()
```

Prefer:

```text
reportRepository
```

over:

```text
repo
```

Avoid unexplained abbreviations.

Names should communicate intent.

---

# 32. Comments

Comments should explain **why**, not what the code obviously does.

Bad:

```ts
// Increment counter
counter++;
```

Good:

```ts
// Retry only transient provider failures.
// Validation failures are deterministic and should not be retried.
```

If code requires many comments to explain what it does, consider refactoring it.

---

# 33. Avoid Premature Abstraction

Do not create abstractions such as:

```text
BaseService
BaseRepository
GenericController
UniversalDataManager
AbstractFactory
```

without a demonstrated need.

First identify actual repetition and variation.

Then abstract.

> **Do not abstract hypothetical future requirements.**

---

# 34. Avoid God Objects

No single module/class should become responsible for:

```text
Database
Authentication
AI
Business Logic
HTTP
Logging
Notifications
```

Separate responsibilities according to domain and application boundaries.

---

# 35. Avoid Circular Dependencies

Do not allow uncontrolled dependency cycles:

```text
A → B → C → A
```

If circular dependencies appear, stop and reassess the architecture.

They often indicate misplaced responsibilities or poor boundaries.

---

# 36. Refactoring Rules

When implementing a feature:

1. Understand the existing architecture.
2. Identify the correct domain.
3. Check existing abstractions.
4. Reuse existing behavior where appropriate.
5. Avoid duplicating existing functionality.
6. Refactor only when it improves the design.
7. Avoid unrelated large-scale refactoring.

Keep changes focused.

---

# 37. Change Discipline

Prefer changes with one clear purpose.

Good:

```text
feat: add report query tool
```

Avoid mixing unrelated changes:

```text
feat: add report query + rewrite authentication + redesign database + redesign UI
```

unless those changes are genuinely coupled.

---

# 38. Observability

Production architecture should eventually support:

- Structured logging
- Request IDs
- Error tracking
- Performance monitoring
- API latency monitoring
- Database query monitoring
- AI request tracing
- AI token/cost tracking where applicable

Do not introduce unnecessarily complex observability infrastructure before requirements justify it.

---

# 39. Documentation and ADRs

Significant architectural decisions should be documented.

Recommended structure:

```text
docs/
└── adr/
    ├── 001-backend-architecture.md
    ├── 002-database-modeling.md
    ├── 003-authentication.md
    └── ...
```

Each ADR should contain:

```text
Context
Problem
Options
Decision
Trade-offs
Consequences
```

This prevents architectural decisions from being forgotten or repeatedly reconsidered.

---

# 40. AI Coding Agent Workflow

For every meaningful task, the AI agent should follow this workflow:

```text
1. Understand
      ↓
2. Inspect existing code
      ↓
3. Identify domain/boundary
      ↓
4. Determine whether an architectural decision is required
      ↓
5. Ask the developer if required
      ↓
6. Reason about the solution
      ↓
7. Confirm the decision when consequential
      ↓
8. Implement
      ↓
9. Test
      ↓
10. Review for architectural consistency
      ↓
11. Report changes
```

The agent should not immediately start writing code when requirements are ambiguous.

---

# 41. Before Modifying Existing Code

Before modifying an existing module, the agent should inspect:

- Its callers
- Its dependencies
- Its domain
- Existing types
- Existing validation
- Existing tests
- Existing API contracts
- Existing state management
- Related modules

Do not rewrite code based solely on the file currently open.

---

# 42. Backward Compatibility

When modifying an existing API or domain behavior, consider:

- Existing frontend consumers
- Existing API consumers
- Existing database records
- Existing background jobs
- Existing tests
- Existing integrations

Do not break an existing contract silently.

If a breaking change is required, identify it explicitly before implementation.

---

# 43. Performance

Do not optimize prematurely.

However, always avoid obvious performance problems such as:

- N+1 database queries
- Unbounded queries
- Missing indexes on critical query paths
- Unnecessary client-side rendering
- Excessive global state
- Repeated expensive AI calls
- Loading large datasets unnecessarily
- Unbounded request payloads

Performance-sensitive architectural decisions require discussion before implementation.

---

# 44. Scalability

The system should be designed so that domains can grow independently.

Avoid architectures where adding a new feature requires modifying one giant:

```text
controller
service
router
store
component
```

Instead, prefer adding capability within the appropriate domain/feature boundary.

---

# 45. Code Quality Checklist

Before considering a meaningful implementation complete, verify:

### Architecture

- [ ] Correct domain
- [ ] Clear dependency direction
- [ ] No unnecessary coupling
- [ ] No circular dependencies
- [ ] No inappropriate abstractions

### Backend

- [ ] Fastify used correctly
- [ ] Request input validated
- [ ] Zod schemas exist where required
- [ ] Controllers remain thin
- [ ] Business logic is outside controllers
- [ ] Mongoose is used for MongoDB
- [ ] Error handling is centralized
- [ ] CORS is configured
- [ ] Rate limiting is configured
- [ ] Request limits are appropriate

### Frontend

- [ ] Next.js conventions followed
- [ ] Server/client boundary is intentional
- [ ] Zustand is used only where appropriate
- [ ] Components use composition
- [ ] shadcn/ui/Radix are used consistently
- [ ] Lucide is used for icons
- [ ] Validation uses Zod

### AI

- [ ] LLM output is treated as untrusted
- [ ] Structured output is validated
- [ ] Tools have explicit schemas
- [ ] Arbitrary model output is not directly executed
- [ ] AI architecture remains extensible

### Maintainability

- [ ] Names are clear
- [ ] Code is readable
- [ ] No unnecessary comments
- [ ] No unnecessary abstractions
- [ ] Tests cover important behavior
- [ ] Significant decisions are documented

---

# 46. Golden Rules

These rules have the highest priority within the engineering guidelines.

### Rule 1

**Do not make major architectural decisions without asking first.**

### Rule 2

**Ask → Reason → Decide → Implement → Validate → Document.**

### Rule 3

**Business logic must not live inside HTTP controllers.**

### Rule 4

**Runtime input must be validated with Zod.**

### Rule 5

**MongoDB access must use Mongoose.**

### Rule 6

**Zustand is not a dumping ground for all application data.**

### Rule 7

**Prefer composition over inheritance.**

### Rule 8

**Prefer domain boundaries over technical-layer sprawl.**

### Rule 9

**LLM output is untrusted input and must be validated.**

### Rule 10

**Security controls belong at the API boundary.**

### Rule 11

**Do not introduce design patterns without a concrete reason.**

### Rule 12

**Do not introduce abstractions for hypothetical future requirements.**

### Rule 13

**Readable code is more important than clever code.**

### Rule 14

**When architectural intent is unclear, stop and ask instead of silently choosing.**

### Rule 15

**Every significant architectural decision must be explainable.**

### Rule 16

**Build for current requirements while preserving deliberate extension points for foreseeable growth.**

---

# 47. Final Principle

The AI agent should optimize for the long-term health of the codebase.

The goal is not:

> "Make this feature work."

The goal is:

> **"Make this feature work while preserving a coherent architecture that another engineer can understand, test, extend, and refactor months or years later."**
