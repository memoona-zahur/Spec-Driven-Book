import React from 'react';
import OriginalDocPaginator from '@theme-original/DocPaginator';
import Link from '@docusaurus/Link';
import clsx from 'clsx';

import styles from './styles.module.css';

/**
 * Enhanced DocPaginator component that adds Agent Factory-inspired
 * navigation cards for previous/next chapter navigation
 */
export default function DocPaginatorEnhanced(props) {
  // Access the previous and next from the original props
  const { previous, next } = props;

  return (
    <>
      {(previous || next) && (
        <div className={styles.paginatorContainer}>
          <div className="container">
            <div className="row">
              {previous && (
                <div className="col col--6">
                  <Link
                    to={previous.permalink}
                    className={clsx(styles.navCard, styles.navCardPrev)}
                    aria-label={`Previous: ${previous.title}`}
                  >
                    <div className={styles.navCardContent}>
                      <div className={styles.navCardDirection}>
                        ← Previous
                      </div>
                      <h3 className={styles.navCardTitle}>
                        {previous.title}
                      </h3>
                      <p className={styles.navCardDescription}>
                        Continue your journey
                      </p>
                    </div>
                  </Link>
                </div>
              )}

              {next && (
                <div className={clsx("col", previous ? "col--6" : "col--12")}>
                  <Link
                    to={next.permalink}
                    className={clsx(styles.navCard, styles.navCardNext)}
                    aria-label={`Next: ${next.title}`}
                  >
                    <div className={styles.navCardContent}>
                      <div className={styles.navCardDirection}>
                        Next →
                      </div>
                      <h3 className={styles.navCardTitle}>
                        {next.title}
                      </h3>
                      <p className={styles.navCardDescription}>
                        Continue your journey
                      </p>
                    </div>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <OriginalDocPaginator {...props} />
    </>
  );
}