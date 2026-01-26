import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './HomepageFeatures.module.css';

const FeatureList = [
  {
    title: 'Robotic Nervous System',
    icon: '🤖',
    description: 'Master ROS 2 architecture as the neural foundation connecting AI brains to robot bodies. Build robust communication systems.',
    link: '/module1',
    badge: 'Module 1',
  },
  {
    title: 'Digital Twin Simulation',
    icon: '🌐',
    description: 'Build physics-based simulations using Gazebo and high-fidelity visual environments with Unity for safe robot testing.',
    link: '/module2',
    badge: 'Module 2',
  },
  {
    title: 'AI Agent Integration',
    icon: '🧠',
    description: 'Connect large language models and AI agents to control humanoid robots with natural language understanding.',
    link: '/module1/Chapter-2-Bridging-AI-Agents-to-Robots/ai-agent-integration',
    badge: 'AI Guide',
  },
  {
    title: 'Sensor Fusion',
    icon: '📡',
    description: 'Combine data from cameras, LiDAR, IMUs, and force sensors to give your robot comprehensive environmental awareness.',
    link: '/module1',
    badge: 'Perception',
  },
  {
    title: 'Motion Planning',
    icon: '🏃',
    description: 'Implement advanced locomotion and manipulation algorithms for smooth, natural humanoid movement.',
    link: '/module1',
    badge: 'Control',
  },
  {
    title: 'Production Ready',
    icon: '🚀',
    description: 'Deploy robust, scalable robotic systems with Docker, testing pipelines, and production-grade architecture.',
    link: '/module2',
    badge: 'Deploy',
  },
];

function Feature({ title, icon, description, link, badge }) {
  return (
    <div className={styles.featureCol}>
      <Link to={link} className={styles.featureCard}>
        <div className={styles.featureIcon}>{icon}</div>
        <div className={styles.featureContent}>
          <h3 className={styles.featureTitle}>{title}</h3>
          <p className={styles.featureDescription}>{description}</p>
        </div>
        <div className={styles.featureFooter}>
          <span className={styles.featureBadge}>{badge}</span>
          <span className={styles.featureArrow}>→</span>
        </div>
      </Link>
    </div>
  );
}

export default function HomepageFeatures() {
  return (
    <section className={styles.features}>
      <div className={styles.featuresContainer}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionLabel}>// WHAT MAKES THIS BOOK DIFFERENT</span>
          <h2 className={styles.sectionTitle}>
            A Comprehensive, Production-Focused Approach
          </h2>
          <p className={styles.sectionSubtitle}>
            Learn to build humanoid robots from the ground up with practical, real-world examples
          </p>
        </div>
        <div className={styles.featuresGrid}>
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}