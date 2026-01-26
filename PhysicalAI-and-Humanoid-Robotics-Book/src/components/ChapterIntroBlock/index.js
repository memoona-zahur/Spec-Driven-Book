import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

/**
 * Chapter Intro Block component for consistent chapter introductions
 * with Agent Factory-inspired design
 */
export default function ChapterIntroBlock({ title, description, objectives, duration }) {
  return (
    <div className={clsx(styles.chapterIntroBlock, 'margin-bottom--lg')}>
      <div className={styles.header}>
        <h1 className={styles.title}>{title}</h1>
        {duration && (
          <span className={styles.durationBadge}>
            🕐 ~{duration} min read
          </span>
        )}
      </div>

      {description && (
        <p className={styles.description}>
          {description}
        </p>
      )}

      {objectives && objectives.length > 0 && (
        <div className={styles.objectivesSection}>
          <h3 className={styles.sectionTitle}>Learning Objectives</h3>
          <ul className={styles.objectivesList}>
            {objectives.map((objective, index) => (
              <li key={index} className={styles.objectiveItem}>
                <span className={styles.bullet}>•</span>
                {objective}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}