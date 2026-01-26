import React from 'react';
import OriginalHeading from '@theme-original/Heading';
import clsx from 'clsx';

import styles from './styles.module.css';

/**
 * Enhanced Heading component that adds Agent Factory-inspired
 * anchor linking with better visual feedback
 */
export default function Heading({ as: Component = 'h1', id, ...props }) {
  if (!id) {
    return <OriginalHeading as={Component} {...props} />;
  }

  return (
    <OriginalHeading as={Component} id={id} {...props}>
      {props.children}
      <a
        href={`#${id}`}
        className={clsx(styles.anchor, 'anchor')}
        aria-label={`Direct link to ${Component} "${props.children}"`}
      >
        #
      </a>
    </OriginalHeading>
  );
}