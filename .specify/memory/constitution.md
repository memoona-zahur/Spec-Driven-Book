<!-- SYNC IMPACT REPORT
Version change: N/A (initial version) → 1.0.0
Modified principles: N/A (new principles)
Added sections: All sections (initial creation)
Removed sections: N/A
Templates requiring updates: ✅ verified - .specify/templates/plan-template.md, .specify/templates/spec-template.md, .specify/templates/tasks-template.md
Follow-up TODOs: None
-->

# AI/Spec-Driven Technical Book with Embedded RAG Chatbot Constitution

## Core Principles

### Specification-First Development
All features and functionality must be derived from explicit specifications; No implementation without a corresponding spec; Changes to behavior require spec updates first; All code must align with documented requirements

### AI-Native Authorship
Claude Code and AI tools are primary authoring mechanisms for content and code; All technical explanations must be verified through AI validation; Code examples must be AI-reviewed for correctness and current best practices

### Technical Accuracy and Implementation Fidelity
All technical content must be correct, current, and verifiable; Code examples must be runnable and aligned with the final implementation; All explanations must be factually accurate and tested

### Reproducibility and Deployability
All systems must be fully reproducible from documentation; End-to-end deployment must be achievable by third parties; All infrastructure and dependencies must be clearly documented and accessible

### Integrated AI Tooling
Tight integration between content and interactive AI tooling is required; RAG chatbot must be embedded directly into the published book UI; All AI features must be non-hallucinatory and grounded in source content

### Quality and Validation
All code paths must be reviewed for correctness; Chatbot answers must be validated against source text; Zero tolerance for broken links and build errors; All features must be tested with direct factual queries, conceptual questions, and user-selected text constraints

## Content and Technical Standards
Content must be authored in Markdown-first format with consistent formatting; Code examples must be runnable and tested; Writing style must be clear, instructional, and developer-focused; Audience is software engineers, AI engineers, and advanced students; All technical explanations must be current and verifiable

## Development and Deployment Workflow
Documentation framework uses Docusaurus; Deployment target is GitHub Pages; All infrastructure choices must be documented; Free-tier compatible architecture required where possible; Repository must include clear setup instructions for third-party deployment

## Governance

Constitution supersedes all other practices; All implementations must verify compliance with these principles; Amendments require documentation, approval, and migration plan; All code reviews must check for constitution compliance

**Version**: 1.0.0 | **Ratified**: 2025-12-25 | **Last Amended**: 2025-12-25