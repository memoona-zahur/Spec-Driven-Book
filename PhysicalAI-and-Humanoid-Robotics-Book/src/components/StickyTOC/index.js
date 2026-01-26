import React, { useState, useEffect } from 'react';
import { useLocation } from '@docusaurus/router';
import { useActivePlugin, useDoc } from '@docusaurus/plugin-content-docs/client';
import clsx from 'clsx';

import styles from './styles.module.css';

/**
 * Sticky Table of Contents component that shows document headings
 * with Agent Factory-inspired design and sticky positioning
 */
export default function StickyTOC() {
  const location = useLocation();
  const [headings, setHeadings] = useState([]);
  const [activeId, setActiveId] = useState('');
  const { pluginOptions: { routeBasePath } } = useActivePlugin({ failfast: true });
  const { frontMatter } = useDoc();
  const { hide_table_of_contents: hideTableOfContents } = frontMatter;

  // Check if we're on a documentation page
  const isDocsPage = location.pathname.startsWith(`/${routeBasePath}/`) && !hideTableOfContents;

  useEffect(() => {
    if (!isDocsPage) {
      return;
    }

    // Extract headings from the page
    const headingElements = Array.from(document.querySelectorAll('h1, h2, h3, h4')).map(el => ({
      id: el.id,
      text: el.textContent,
      level: parseInt(el.tagName.charAt(1)),
    }));

    // Only include headings with IDs
    const validHeadings = headingElements.filter(heading => heading.id);

    setHeadings(validHeadings);

    // Handle scroll spy to highlight active heading
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200; // Offset for navbar

      // Find the heading that is currently in view
      for (let i = validHeadings.length - 1; i >= 0; i--) {
        const heading = validHeadings[i];
        const element = document.getElementById(heading.id);

        if (element && element.offsetTop <= scrollPosition) {
          setActiveId(heading.id);
          break;
        }
      }
    };

    // Initial calculation
    handleScroll();

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);

    // Cleanup
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname, isDocsPage]);

  // Don't render if not on docs page or no headings
  if (!isDocsPage || headings.length === 0) {
    return null;
  }

  return (
    <div className={clsx(styles.stickyTOC, 'thin-scrollbar')}>
      <div className={styles.tocHeader}>
        <h3 className={styles.tocTitle}>On this page</h3>
      </div>
      <ul className={styles.tocList}>
        {headings.map((heading) => (
          <li
            key={heading.id}
            className={clsx(
              styles.tocItem,
              styles[`tocItemL${heading.level}`],
              activeId === heading.id && styles.tocItemActive
            )}
            style={{ paddingLeft: `${(heading.level - 1) * 12}px` }}
          >
            <a
              href={`#${heading.id}`}
              className={clsx(
                styles.tocLink,
                activeId === heading.id && styles.tocLinkActive
              )}
              onClick={(e) => {
                e.preventDefault();
                const element = document.getElementById(heading.id);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                  setActiveId(heading.id);
                }
              }}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}