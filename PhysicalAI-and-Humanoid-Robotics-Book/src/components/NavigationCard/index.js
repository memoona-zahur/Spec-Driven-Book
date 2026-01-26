import React from 'react';
import Link from '@docusaurus/Link';
import clsx from 'clsx';
import styles from './styles.module.css';

/**
 * Navigation Card component for next/previous chapter navigation
 * with Agent Factory-inspired design
 */
export default function NavigationCard({ direction = 'next', title, description, to, icon }) {
  const isNext = direction === 'next';

  const defaultIcons = {
    next: '→',
    previous: '←'
  };

  const displayIcon = icon || defaultIcons[direction] || defaultIcons.next;

  return (
    <div className={clsx(styles.navigationCard, styles[`navigationCard-${direction}`])}>
      <Link to={to} className={styles.link}>
        <div className={styles.content}>
          <div className={styles.direction}>
            <span className={styles.icon}>{displayIcon}</span>
            <span className={styles.directionText}>
              {isNext ? 'Next' : 'Previous'}
            </span>
          </div>
          <h3 className={styles.title}>{title}</h3>
          {description && (
            <p className={styles.description}>{description}</p>
          )}
        </div>
        <div className={styles.arrow}>
          {isNext ? '→' : '←'}
        </div>
      </Link>
    </div>
  );
}