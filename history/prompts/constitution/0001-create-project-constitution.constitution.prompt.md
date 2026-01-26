---
id: 0001
title: Create-Project-Constitution
stage: constitution
date: 2025-12-25
surface: agent
model: claude-sonnet-4-5-20250929
feature: none
branch: master
user: Claude
command: /sp.constitution
labels: ["constitution", "specification", "governance"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/0001-create-project-constitution.constitution.prompt.md
tests: []
---

## Prompt

/sp.constitution

Project: AI/Spec-Driven Technical Book with Embedded RAG Chatbot

Overview:
Design, author, and deploy a unified technical book using Claude Code and Spec-Kit Plus, published via Docusaurus to GitHub Pages, with an integrated Retrieval-Augmented Generation (RAG) chatbot capable of answering questions about the book content, including user-selected text grounding.

Core principles:
- Specification-first development (all features derived from explicit specs)
- AI-native authorship (Claude Code used for writing, refactoring, and validation)
- Technical accuracy and implementation fidelity
- Clear pedagogy for professional developers and advanced learners
- Reproducibility and deployability (end-to-end runnable system)
- Tight integration between content and interactive AI tooling

Key standards:

Content & Writing:
- All technical explanations must be correct, current, and verifiable
- Code examples must be runnable and aligned with the final implementation
- Writing style: clear, instructional, and developer-focused
- Audience: software engineers, AI engineers, and advanced students
- Diagrams and architecture explanations included where relevant
- Progressive structure: concepts → specs → implementation → deployment

Book & Documentation:
- Documentation framework: Docusaurus
- Deployment target: GitHub Pages
- Content authored and maintained via Spec-Kit Plus workflows
- Navigation, versioning, and sidebar structure must be coherent
- Markdown-first authoring with consistent formatting

RAG Chatbot:
- Embedded directly into the published book UI
- Uses OpenAI Agents / ChatKit SDKs
- Backend framework: FastAPI
- Vector storage: Qdrant Cloud (Free Tier)
- Relational storage: Neon Serverless Postgres
- Supports:
  - Book-wide question answering
  - Context-aware answers grounded only in selected user text
  - Source attribution to book sections or passages
- No hallucinated answers outside indexed content

Data & Retrieval:
- All book content indexed for retrieval
- Chunking strategy documented and justified
- Embedding model explicitly specified
- Retrieval and ranking logic reproducible
- Clear separation between retrieval, reasoning, and response generation

Constraints:
- Repository must be deployable with clear setup instructions
- All infrastructure choices documented
- Free-tier–compatible architecture where possible
- No proprietary or undisclosed dependencies

Quality & Validation:
- All code paths reviewed for correctness
- Chatbot answers validated against source text
- Broken links and build errors: zero tolerance
- Deployment verified on GitHub Pages
- RAG system tested with:
  - Direct factual queries
  - Conceptual questions
  - User-selected text constraints

Success criteria:
- Book successfully published and accessible via GitHub Pages
- RAG chatbot fully functional and embedded
- Chatbot answers are accurate, grounded, and non-hallucinatory
- Repository can be cloned, built, and deployed by a third party
- Project demonstrates best practices in AI-native, spec-driven development

## Response snapshot

Created the project constitution for the AI/Spec-Driven Technical Book with Embedded RAG Chatbot project. The constitution includes six core principles: Specification-First Development, AI-Native Authorship, Technical Accuracy and Implementation Fidelity, Reproducibility and Deployability, Integrated AI Tooling, and Quality and Validation. It also includes sections on Content and Technical Standards, Development and Deployment Workflow, and Governance. The constitution has been saved to .specify/memory/constitution.md with version 1.0.0, ratified on 2025-12-25.

## Outcome

- ✅ Impact: Successfully created project constitution with 6 core principles and governance structure
- 🧪 Tests: No tests required for constitution creation
- 📁 Files: Created .specify/memory/constitution.md and PHR record
- 🔁 Next prompts: /sp.specify to create feature specification
- 🧠 Reflection: Constitution provides clear governance framework for spec-driven development approach

## Evaluation notes (flywheel)

- Failure modes observed: None
- Graders run and results (PASS/FAIL): N/A
- Prompt variant (if applicable): N/A
- Next experiment (smallest change to try): N/A
