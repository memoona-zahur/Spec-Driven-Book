# Data Model: Docusaurus UI/UX Transformation

## Entity Definitions

### Book Structure Entities

#### Module
- **Name**: String (required) - The module title (e.g., "The Robotic Nervous System")
- **Description**: String (optional) - Brief description of the module
- **Order**: Integer (required) - The sequence order of the module
- **Chapters**: Array of Chapter references (required) - List of chapters in this module
- **Metadata**: Object (optional) - Additional properties like difficulty level, estimated reading time

#### Chapter
- **Title**: String (required) - The chapter title
- **Description**: String (optional) - Brief description of the chapter
- **Module**: Module reference (required) - The parent module
- **Order**: Integer (required) - The sequence order within the module
- **Sections**: Array of Section references (required) - List of sections in this module
- **Metadata**: Object (optional) - Additional properties like difficulty level, estimated reading time, learning objectives

#### Section
- **Title**: String (required) - The section title
- **Chapter**: Chapter reference (required) - The parent chapter
- **Order**: Integer (required) - The sequence order within the chapter
- **Content**: String (required) - The section content in Markdown/MDX format
- **Metadata**: Object (optional) - Additional properties like difficulty level, estimated reading time

### Navigation Entities

#### NavigationItem
- **Label**: String (required) - The display text for the navigation item
- **Path**: String (required) - The URL path to the destination
- **Type**: Enum (required) - One of: "module", "chapter", "section", "external"
- **Children**: Array of NavigationItem references (optional) - Sub-items for hierarchical navigation
- **Active**: Boolean (optional) - Whether this item is currently active/highlighted
- **Collapsed**: Boolean (optional) - Whether the submenu is collapsed (for hierarchical items)

#### Breadcrumb
- **Items**: Array of BreadcrumbItem (required) - Ordered list of navigation items leading to current page
- **Current**: String (required) - The title of the current page

#### BreadcrumbItem
- **Label**: String (required) - The display text for the breadcrumb item
- **Path**: String (optional) - The URL path to the destination (null for current page)

### User Preference Entities

#### ThemePreference
- **UserId**: String (optional) - The user identifier (if available)
- **Theme**: Enum (required) - One of: "light", "dark", "system"
- **Timestamp**: DateTime (required) - When the preference was last updated

#### ReadingPosition
- **UserId**: String (optional) - The user identifier (if available)
- **PagePath**: String (required) - The path of the page
- **ScrollPosition**: Integer (required) - The scroll position in pixels
- **LastAccessed**: DateTime (required) - When the position was last saved
- **EstimatedProgress**: Float (optional) - Estimated progress through the page (0.0 to 1.0)

### Component Configuration Entities

#### ComponentConfig
- **Name**: String (required) - The component name
- **Props**: Object (required) - Configuration properties for the component
- **Variants**: Object (optional) - Different variations of the component
- **Styles**: Object (optional) - Styling overrides for the component

#### CalloutConfig
- **Type**: Enum (required) - One of: "info", "warning", "note", "tip", "caution"
- **Icon**: String (optional) - Icon identifier to display with the callout
- **Color**: String (optional) - Color scheme for the callout
- **Title**: String (optional) - Default title for the callout
- **Collapsible**: Boolean (optional) - Whether the callout can be collapsed

## Relationships

### Module-Chapter Relationship
- One-to-Many: One module contains many chapters
- Bidirectional: Chapters reference their parent module
- Cascade: Deleting a module removes all associated chapters

### Chapter-Section Relationship
- One-to-Many: One chapter contains many sections
- Bidirectional: Sections reference their parent chapter
- Cascade: Deleting a chapter removes all associated sections

### Navigation Hierarchy
- Self-referencing: NavigationItem can contain child NavigationItems
- Recursive: Supports arbitrary nesting depth
- Polymorphic: Different types of navigation items (module, chapter, section)

## Validation Rules

### Module Validation
- Name must be 1-100 characters
- Order must be a positive integer
- At least one chapter must be associated with each module

### Chapter Validation
- Title must be 1-100 characters
- Order must be a positive integer
- Must belong to exactly one module
- At least one section must be associated with each chapter

### Section Validation
- Title must be 1-100 characters
- Must belong to exactly one chapter
- Content must not be empty

### NavigationItem Validation
- Label must be 1-50 characters
- Path must be a valid URL path
- Children array size must not exceed 100 items for performance reasons

## State Transitions

### Navigation Item States
- Collapsed → Expanded (when user clicks expand icon)
- Expanded → Collapsed (when user clicks collapse icon)
- Inactive → Active (when user navigates to the item's path)
- Active → Inactive (when user navigates away from the item's path)

### Theme Preference States
- Unset → Light/Dark/System (when user makes a selection)
- Light/Dark/System → Light/Dark/System (when user changes selection)
- Light/Dark/System → Unset (when user clears preference)

## Access Patterns

### Reading Flow
1. User accesses Module → Retrieve Module with associated Chapters
2. User accesses Chapter → Retrieve Chapter with associated Sections
3. User accesses Section → Retrieve Section content and navigation context

### Navigation Building
1. Retrieve all Modules with their Chapters and Sections
2. Build hierarchical Navigation structure
3. Apply user's theme preference
4. Highlight current navigation item based on path

### User Preference Loading
1. Check if user is authenticated
2. Load ThemePreference if available
3. Load ReadingPosition for current page if available
4. Apply preferences to UI components