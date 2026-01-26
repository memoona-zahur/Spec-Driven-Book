import React from 'react';
import { useLocation } from '@docusaurus/router';
import { useDocsVersion } from '@docusaurus/plugin-content-docs/client';
import { useDoc } from '@docusaurus/plugin-content-docs/client';
import Link from '@docusaurus/Link';
import clsx from 'clsx';

import styles from './styles.module.css';

/**
 * Enhanced Breadcrumb component that shows the user's location
 * in the documentation hierarchy with Agent Factory-inspired styling
 */
export default function Breadcrumb() {
  const location = useLocation();
  const doc = useDoc();
  const version = useDocsVersion();

  if (!doc) {
    return null;
  }

  const { sidebar, frontMatter } = doc;
  const { breadcrumb: showBreadcrumb = true } = frontMatter;

  if (!showBreadcrumb || !sidebar) {
    return null;
  }

  // Extract breadcrumbs from sidebar
  const breadcrumbs = [];

  // Get the current sidebar
  const sidebarData = doc.sidebar;

  // Simple approach: use the document's metadata to build breadcrumbs
  // In a real implementation, we'd traverse the sidebar structure to find the path

  // Add home link
  breadcrumbs.push({
    label: 'Home',
    href: '/',
    isCurrent: location.pathname === '/' || location.pathname.startsWith('/docs')
  });

  // Add module link if applicable
  if (location.pathname.includes('/module1')) {
    breadcrumbs.push({
      label: 'Module 1: The Robotic Nervous System',
      href: '/module1',
      isCurrent: location.pathname === '/module1' || location.pathname.startsWith('/module1/')
    });
  } else if (location.pathname.includes('/module2')) {
    breadcrumbs.push({
      label: 'Module 2: The Digital Twin',
      href: '/module2',
      isCurrent: location.pathname === '/module2' || location.pathname.startsWith('/module2/')
    });
  } else if (location.pathname.includes('/module3')) {
    breadcrumbs.push({
      label: 'Module 3: The AI-Robot Brain',
      href: '/module3',
      isCurrent: location.pathname === '/module3' || location.pathname.startsWith('/module3/')
    });
  }

  // Add chapter link if we're in a chapter
  const pathParts = location.pathname.split('/');
  if (pathParts.length > 2) {
    const chapterPart = pathParts[2];
    if (chapterPart.includes('Chapter')) {
      // Extract chapter name from URL
      const chapterName = chapterPart.replace(/-/g, ' ');
      breadcrumbs.push({
        label: chapterName,
        href: location.pathname,
        isCurrent: true
      });
    }
  }

  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav className={clsx(styles.breadcrumbContainer, 'padding-horiz--md')} aria-label="breadcrumbs">
      <ul className={clsx(styles.breadcrumbList, 'clean-list')}>
        {breadcrumbs.map((crumb, idx) => (
          <li key={idx} className={styles.breadcrumbListItem}>
            {idx > 0 && <span className={styles.breadcrumbSeparator}>/</span>}
            {crumb.isCurrent ? (
              <span className={styles.breadcrumbCurrent}>{crumb.label}</span>
            ) : (
              <Link to={crumb.href} className={styles.breadcrumbLink}>
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}