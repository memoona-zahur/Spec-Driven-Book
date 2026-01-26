import React from 'react';
import OriginalNavbar from '@theme-original/Navbar';
import { useLocation } from '@docusaurus/router';
import clsx from 'clsx';

/**
 * Enhanced Navbar component that adds Agent Factory-inspired
 * sticky sidebar behavior and layout optimizations
 */
export default function NavbarWrapper(props) {
  const location = useLocation();

  // Determine if we're on a documentation page where sidebar is relevant
  const isDocsPage = location.pathname.startsWith('/docs');

  // Add custom classes for styling
  const navbarClasses = clsx(
    'navbar-wrapper',
    isDocsPage && 'navbar-wrapper--docs-page'
  );

  return (
    <div className={navbarClasses}>
      <OriginalNavbar {...props} />
    </div>
  );
}