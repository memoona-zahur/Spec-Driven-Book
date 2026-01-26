import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

/**
 * Callout Block component for note, warning, info, etc.
 * with Agent Factory-inspired design
 */
export default function CalloutBlock({ type = 'note', title, children, icon }) {
  const calloutTypes = {
    note: {
      bg: 'var(--ifm-color-primary)',
      text: 'white',
      icon: '📝',
      title: 'Note'
    },
    warning: {
      bg: '#f59e0b',
      text: 'white',
      icon: '⚠️',
      title: 'Warning'
    },
    info: {
      bg: '#3b82f6',
      text: 'white',
      icon: 'ℹ️',
      title: 'Info'
    },
    tip: {
      bg: '#10b981',
      text: 'white',
      icon: '💡',
      title: 'Tip'
    },
    danger: {
      bg: '#ef4444',
      text: 'white',
      icon: '🚨',
      title: 'Danger'
    }
  };

  const calloutConfig = calloutTypes[type] || calloutTypes.note;
  const displayTitle = title || calloutConfig.title;
  const displayIcon = icon || calloutConfig.icon;

  return (
    <div
      className={clsx(styles.calloutBlock, styles[`callout-${type}`])}
      style={{
        '--callout-bg': calloutConfig.bg,
        '--callout-text': calloutConfig.text
      }}
    >
      <div className={styles.header}>
        <div className={styles.icon}>{displayIcon}</div>
        <h3 className={styles.title}>{displayTitle}</h3>
      </div>
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}