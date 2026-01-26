# Quickstart Guide: Docusaurus UI/UX Transformation

## Getting Started

This quickstart guide provides the essential steps to begin implementing the UI/UX transformation for the Physical AI and Humanoid Robotics Book.

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git for version control
- Basic knowledge of React and Docusaurus
- Access to the `PhysicalAI-and-Humanoid-Robotics-Book` repository

## Initial Setup

### 1. Clone and Prepare the Repository

```bash
# Clone the repository
git clone <repository-url>
cd PhysicalAI-and-Humanoid-Robotics-Book

# Install dependencies
npm install
```

### 2. Verify Current Setup

```bash
# Start the development server
npm start

# Verify the site loads correctly at http://localhost:3000
```

## Phase 1: Information Architecture

### 1.1 Update Sidebar Configuration

Modify `sidebars.js` to implement the book-style hierarchy:

```javascript
// sidebars.js
module.exports = {
  docsSidebar: [
    {
      type: 'category',
      label: '🤖 Module 1: The Robotic Nervous System (ROS 2)',
      collapsible: true,
      collapsed: false,
      items: [
        'module1/index',
        {
          type: 'category',
          label: 'Chapter 1: Introduction to ROS 2 Architecture',
          items: [
            'module1/Chapter-1-Introduction-to-ROS-2-Architecture/intro-ros2-architecture',
          ],
        },
        // ... additional chapters
      ],
    },
    // ... additional modules
  ],
};
```

### 1.2 Update Navigation Structure

Update `docusaurus.config.js` to include book-style navigation:

```javascript
// docusaurus.config.js - navbar items
items: [
  {
    type: 'docSidebar',
    sidebarId: 'docsSidebar',
    position: 'left',
    label: 'Modules',
  },
  {
    to: '/module1',
    label: 'Module 1',
    position: 'left',
  },
  {
    to: '/module2',
    label: 'Module 2',
    position: 'left',
  },
  {
    to: '/module3',
    label: 'Module 3',
    position: 'left',
  },
  // ... other items
],
```

## Phase 2: Theme Customization

### 2.1 Create Custom Theme Directory

Create the following directory structure:

```
src/
  components/
  theme/
    Layout/
    DocPage/
    Navbar/
```

### 2.2 Override Layout Components

Create a custom layout component to implement book-style navigation:

```jsx
// src/theme/Layout/index.js
import React from 'react';
import OriginalLayout from '@theme-original/Layout';
import { useLocation } from '@docusaurus/router';

export default function Layout(props) {
  const { pathname } = useLocation();
  const isHomePage = pathname === '/';

  return (
    <OriginalLayout {...props}>
      {/* Add custom components for book-style UI */}
      {!isHomePage && (
        <aside className="sticky-toc-container">
          {/* Sticky table of contents will go here */}
        </aside>
      )}
      {props.children}
    </OriginalLayout>
  );
}
```

### 2.3 Customize CSS Variables

Update `src/css/custom.css` with book-style design system:

```css
/* src/css/custom.css */
:root {
  /* Typography */
  --ifm-font-size-base: 18px;
  --ifm-line-height-base: 1.6;
  --ifm-heading-font-weight: 500;

  /* Spacing */
  --ifm-spacing-horizontal: 1.5rem;
  --ifm-spacing-vertical: 1.5rem;

  /* Colors - Book-style palette */
  --ifm-color-primary: #2a4d69;
  --ifm-color-primary-dark: #1f3c55;
  --ifm-color-primary-darker: #1c384d;
  --ifm-color-primary-darkest: #0f2433;
  --ifm-color-primary-light: #3b627f;
  --ifm-color-primary-lighter: #446b89;
  --ifm-color-primary-lightest: #5d7e98;

  /* Background and text */
  --ifm-background-color: #f8f9fa;
  --ifm-navbar-background-color: #ffffff;
  --ifm-footer-background-color: #2a4d69;
  --ifm-hero-background-color: #e3f2fd;
}

/* Dark mode variables */
[data-theme='dark'] {
  --ifm-color-primary: #a3cbe7;
  --ifm-color-primary-dark: #7aa8d2;
  --ifm-color-primary-darker: #6b9bc7;
  --ifm-color-primary-darkest: #487fb7;
  --ifm-color-primary-light: #bcd9f0;
  --ifm-color-primary-lighter: #cbe3f3;
  --ifm-color-primary-lightest: #dbebff;

  --ifm-background-color: #0d1117;
  --ifm-navbar-background-color: #161b22;
  --ifm-footer-background-color: #0d1117;
  --ifm-hero-background-color: #0d1117;
}

/* Reading optimizations */
.markdown {
  font-size: 1.1rem;
  line-height: 1.7;
}

/* Code block styling */
.prism-code {
  border-radius: 8px;
  font-size: 0.9rem;
  line-height: 1.5;
}
```

## Phase 3: Component Implementation

### 3.1 Create Book Home Page Component

Create a custom home page layout:

```jsx
// src/components/BookHomepage/index.js
import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';

export default function BookHomepage() {
  const { siteConfig } = useDocusaurusContext();

  return (
    <Layout
      title={`Hello from ${siteConfig.title}`}
      description="Physical AI and Humanoid Robotics Book">
      <main>
        <div className="container">
          <div className="row">
            <div className="col col--12">
              <div className="hero hero--primary">
                <div className="container">
                  <h1 className="hero__title">{siteConfig.title}</h1>
                  <p className="hero__subtitle">{siteConfig.tagline}</p>
                  <div className="margin-top--lg">
                    <Link
                      className="button button--secondary button--lg"
                      to="/module1">
                      Start Reading
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Book modules overview */}
          <div className="row margin-top--lg">
            <div className="col col--4 margin-bottom--lg">
              <div className="card">
                <div className="card__header">
                  <h3>Module 1: The Robotic Nervous System</h3>
                </div>
                <div className="card__body">
                  <p>Introduction to ROS 2, AI agent integration, and URDF modeling.</p>
                </div>
                <div className="card__footer">
                  <Link className="button button--primary" to="/module1">
                    Explore Module
                  </Link>
                </div>
              </div>
            </div>
            {/* Additional modules... */}
          </div>
        </div>
      </main>
    </Layout>
  );
}
```

### 3.2 Create Navigation Components

Create reusable navigation components:

```jsx
// src/components/StickyTOC/index.js
import React from 'react';
import { useLocation } from '@docusaurus/router';

export default function StickyTOC() {
  const { pathname } = useLocation();
  // Implementation for sticky table of contents
  return (
    <div className="sticky-toc">
      <h4>On this page</h4>
      {/* Dynamic TOC based on current page headings */}
    </div>
  );
}
```

## Phase 4: Testing and Validation

### 4.1 Performance Testing

```bash
# Build the site
npm run build

# Serve the built site locally for testing
npm run serve
```

### 4.2 Accessibility Testing

- Test keyboard navigation
- Verify screen reader compatibility
- Check color contrast ratios
- Validate ARIA attributes

### 4.3 Responsive Testing

- Test on various screen sizes
- Verify mobile navigation works properly
- Check that content remains readable on small screens

## Next Steps

1. Implement the full information architecture
2. Develop custom theme components
3. Add interactive elements
4. Optimize for performance
5. Conduct user testing

## Troubleshooting

### Common Issues

- **Component not loading**: Ensure component is properly exported and imported
- **Styles not applying**: Check CSS class names and specificity
- **Navigation not working**: Verify route paths match sidebar configuration

### Development Commands

```bash
# Start development server
npm start

# Build for production
npm run build

# Serve production build locally
npm run serve

# Clean and reinstall dependencies
rm -rf node_modules package-lock.json && npm install
```