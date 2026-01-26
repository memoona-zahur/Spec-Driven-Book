# Tasks: Docusaurus UI/UX Transformation

## Phase 1: Project Audit & Setup

### Task Group 1 — Project Audit & Setup

- [X] T001 Review existing Docusaurus version, theme, and config files in PhysicalAI-and-Humanoid-Robotics-Book/docusaurus.config.js
- [X] T002 Inventory current sidebar structure and MDX usage in PhysicalAI-and-Humanoid-Robotics-Book/sidebars.js
- [X] T003 Identify custom CSS, plugins, and overrides already in use in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css
- [X] T004 Create UI-upgrade working branch based on implementation plan

## Phase 2: Information Architecture

### Task Group 2 — Information Architecture

- [X] T005 [US1] Define book-level hierarchy following Agent Factory patterns: clear visual separation between modules/chapters/sections, progressive disclosure navigation, visual indicators for completed vs pending sections, and hierarchical indentation style in PhysicalAI-and-Humanoid-Robotics-Book/sidebars.js
- [X] T006 [US1] Redesign sidebar structure to reflect book flow in PhysicalAI-and-Humanoid-Robotics-Book/sidebars.js
- [X] T007 [US1] Configure sidebar collapse/expand behavior in PhysicalAI-and-Humanoid-Robotics-Book/src/theme/DocSidebarItem/index.js
- [X] T008 [US1] Define breadcrumb and chapter progression logic in PhysicalAI-and-Humanoid-Robotics-Book/src/components/Breadcrumb/index.js

## Phase 3: Homepage & Entry Flow

### Task Group 3 — Homepage & Entry Flow

- [X] T009 [US2] Design book-style landing page layout following Agent Factory patterns: hero section with clear value proposition, structured module overview with progress indicators, consistent typography hierarchy, clean visual design with ample white space, and prominent "Start Reading" CTA in PhysicalAI-and-Humanoid-Robotics-Book/src/pages/index.js
- [X] T010 [US2] Add "Start Reading" primary CTA in PhysicalAI-and-Humanoid-Robotics-Book/src/pages/index.js
- [X] T011 [US2] Add book overview, audience, and structure preview in PhysicalAI-and-Humanoid-Robotics-Book/src/pages/index.js
- [X] T012 [US2] Implement landing page using Docusaurus layout components in PhysicalAI-and-Humanoid-Robotics-Book/src/components/BookHomepage/index.js

## Phase 4: Theme & Visual System

### Task Group 4 — Theme & Visual System

- [X] T013 [US3] Select base Docusaurus theme or theme variant in PhysicalAI-and-Humanoid-Robotics-Book/docusaurus.config.js
- [X] T014 [US3] Define typography scale for headings, body, and code in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css
- [X] T015 [US3] Configure color palette and light/dark mode in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css
- [X] T016 [US3] Standardize spacing, margins, and content width in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css

## Phase 5: Layout Enhancements

### Task Group 5 — Layout Enhancements

- [X] T017 [US4] Implement sticky left sidebar behavior in PhysicalAI-and-Humanoid-Robotics-Book/src/theme/Navbar/index.js
- [X] T018 [US4] Implement right-side sticky table of contents in PhysicalAI-and-Humanoid-Robotics-Book/src/components/StickyTOC/index.js
- [X] T019 [US4] Optimize content width for long-form reading in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css
- [X] T020 [US4] Improve code block, figure, and equation styling in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css

## Phase 6: MDX & Reusable Components

### Task Group 6 — MDX & Reusable Components

- [X] T021 [US5] Create reusable MDX component for Chapter intro blocks in PhysicalAI-and-Humanoid-Robotics-Book/src/components/ChapterIntroBlock/index.js
- [X] T022 [US5] Create reusable MDX component for Callouts (note, warning, info) in PhysicalAI-and-Humanoid-Robotics-Book/src/components/CalloutBlock/index.js
- [X] T023 [US5] Create reusable MDX component for Navigation cards (next/previous) in PhysicalAI-and-Humanoid-Robotics-Book/src/components/NavigationCard/index.js
- [X] T024 [US5] Replace ad-hoc markup with standardized components in PhysicalAI-and-Humanoid-Robotics-Book/docs/**/*.mdx

## Phase 7: Navigation & Usability

### Task Group 7 — Navigation & Usability

- [X] T025 [US6] Configure breadcrumbs for chapter context in PhysicalAI-and-Humanoid-Robotics-Book/src/components/Breadcrumb/index.js
- [X] T026 [US6] Add previous/next chapter navigation in PhysicalAI-and-Humanoid-Robotics-Book/src/theme/DocPaginator/index.js
- [X] T027 [US6] Improve in-page anchor linking in PhysicalAI-and-Humanoid-Robotics-Book/src/theme/Heading/index.js
- [X] T028 [US6] Configure search and indexing (Docusaurus-compatible) in PhysicalAI-and-Humanoid-Robotics-Book/docusaurus.config.js

## Phase 8: Responsiveness & Accessibility

### Task Group 8 — Responsiveness & Accessibility

- [X] T029 [US7] Optimize layouts for mobile and tablet in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css
- [X] T030 [US7] Test sidebar, TOC, and navigation on small screens in PhysicalAI-and-Humanoid-Robotics-Book/src/theme/Navbar/index.js
- [X] T031 [US7] Validate contrast, font sizes, and keyboard navigation in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css

## Phase 9: QA & Refinement

### Task Group 9 — QA & Refinement

- [X] T032 [US8] Cross-browser testing for all implemented features
- [X] T033 [US8] Validate reading flow for long chapters in PhysicalAI-and-Humanoid-Robotics-Book/docs/**/*.md
- [X] T034 [US8] Compare final UI against Agent Factory benchmark by evaluating specific elements: typography hierarchy, navigation patterns, sidebar behavior, color schemes, dark mode implementation, content spacing, code block styling, and interactive elements in PhysicalAI-and-Humanoid-Robotics-Book/src/css/custom.css and PhysicalAI-and-Humanoid-Robotics-Book/src/theme/
- [X] T035 [US8] Apply UX polish and performance optimizations in PhysicalAI-and-Humanoid-Robotics-Book/docusaurus.config.js

## Phase 10: Documentation & Handoff

### Task Group 10 — Documentation & Handoff

- [X] T036 [US9] Document UI decisions and theme customizations in PhysicalAI-and-Humanoid-Robotics-Book/docs/ui-decisions.md
- [X] T037 [US9] Provide implementation notes for future chapters in PhysicalAI-and-Humanoid-Robotics-Book/docs/implementation-notes.md
- [X] T038 [US9] Prepare merge-ready PR and rollout checklist in PhysicalAI-and-Humanoid-Robotics-Book/PR_TEMPLATE.md

## Dependencies

- T005-T008 depend on T001-T004 (Information Architecture depends on Project Audit)
- T009-T012 depend on T005-T008 (Homepage depends on Information Architecture)
- T017-T020 depend on T013-T016 (Layout Enhancements depend on Theme & Visual System)
- T025-T028 depend on T021-T024 (Navigation & Usability depend on MDX Components)
- T029-T031 depend on T017-T028 (Responsiveness & Accessibility depend on Layout & Navigation)
- T032-T035 depend on all previous tasks (QA & Refinement depend on all implementation)
- T036-T038 depend on all previous tasks (Documentation & Handoff depend on complete implementation)

## Parallel Execution Opportunities

- [P] T001, T002, T003 can be executed in parallel during Project Audit
- [P] T005, T006 can be executed in parallel during Information Architecture
- [P] T009, T010, T011 can be executed in parallel during Homepage implementation
- [P] T013, T014, T015, T016 can be executed in parallel during Theme setup
- [P] T021, T022, T023 can be executed in parallel during Component creation
- [P] T029, T030, T031 can be executed in parallel during Responsiveness testing

## Implementation Strategy

### MVP Scope
- T001-T004: Project audit and setup
- T005-T008: Basic information architecture
- T013-T016: Basic theme and visual system
- T017-T018: Basic layout enhancements (sticky sidebar and TOC)
- T025-T026: Basic navigation improvements

### Incremental Delivery
- Sprint 1: Project audit and basic IA (T001-T008)
- Sprint 2: Theme and layout enhancements (T009-T020)
- Sprint 3: Components and navigation (T021-T028)
- Sprint 4: Responsiveness, QA and documentation (T029-T038)

## Test Criteria

### User Story 1 (Information Architecture)
- [ ] Sidebar displays modules and chapters in hierarchical structure
- [ ] Collapse/expand functionality works for navigation items
- [ ] Current page is highlighted in navigation
- [ ] Breadcrumb shows path to current page

### User Story 2 (Homepage & Entry Flow)
- [ ] Homepage displays book overview and structure
- [ ] "Start Reading" CTA is prominent and functional
- [ ] Book audience and purpose are clearly communicated

### User Story 3 (Theme & Visual System)
- [ ] Typography is optimized for readability
- [ ] Color palette follows book-style design
- [ ] Light/dark mode toggles work correctly
- [ ] Spacing and content width are optimized for reading

### User Story 4 (Layout Enhancements)
- [ ] Left sidebar remains visible during scrolling
- [ ] Right-side TOC sticks to viewport during scrolling
- [ ] Content width is optimized for long-form reading
- [ ] Code blocks and figures are visually enhanced

### User Story 5 (Reusable Components)
- [ ] Chapter intro blocks display consistently
- [ ] Callout components (note, warning, info) display properly
- [ ] Navigation cards (next/previous) are functional
- [ ] Components are reusable across different content types

### User Story 6 (Navigation & Usability)
- [ ] Breadcrumb navigation shows correct path
- [ ] Previous/next chapter navigation works
- [ ] In-page anchor linking functions properly
- [ ] Search functionality is preserved

### User Story 7 (Responsiveness & Accessibility)
- [ ] Layout adapts to mobile and tablet screens
- [ ] Navigation remains functional on small screens
- [ ] Contrast ratios meet accessibility standards
- [ ] Keyboard navigation works properly

### User Story 8 (QA & Refinement)
- [ ] Site functions correctly across browsers
- [ ] Reading flow is smooth for long chapters
- [ ] UI matches Agent Factory benchmark for typography, navigation, sidebar behavior, color schemes, dark mode, content spacing, code blocks, and interactive elements
- [ ] Performance is optimized

### User Story 9 (Documentation & Handoff)
- [ ] UI decisions are documented
- [ ] Implementation notes are provided
- [ ] PR template includes rollout checklist