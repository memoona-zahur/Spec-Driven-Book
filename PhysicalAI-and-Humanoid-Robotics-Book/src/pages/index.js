import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';

import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={styles.heroBanner}>
      <div className={styles.heroInner}>
        {/* Left Column - Text Content */}
        <div className={styles.heroContent}>
          <div className={styles.heroLabel}>
            Physical AI • Humanoid Robotics
          </div>
          <h1 className={styles.heroTitle}>
            PHYSICAL AI
            <span className={styles.heroTitleAccent}>
              HUMANOID ROBOTICS
            </span>
          </h1>
          <p className={styles.heroSubtitle}>
            The comprehensive blueprint for building intelligent humanoid robots.
            Master ROS 2, digital twins, and AI integration to create the future of robotics.
          </p>
          <div className={styles.buttons}>
            <Link className={styles.primaryBtn} to="/module1">
              START READING
            </Link>
            <Link className={styles.secondaryBtn} to="/module2">
              Explore Digital Twins
            </Link>
          </div>
        </div>

        {/* Right Column - Book Mockup */}
        <div className={styles.heroImage}>
          <img
            src="/img/book-cover.png"
            alt="Physical AI and Humanoid Robotics Book"
            className={styles.bookMockup}
          />
        </div>
      </div>
    </header>
  );
}

function StatsSection() {
  const stats = [
    { number: '100+', label: 'Pages of Content' },
    { number: '4', label: 'Major Modules' },
    { number: '20+', label: 'Practical Examples' },
    { number: '∞', label: 'Learning Possibilities' },
  ];

  return (
    <section className={styles.stats}>
      <div className={styles.statsGrid}>
        {stats.map((stat, idx) => (
          <div key={idx} className={styles.statItem}>
            <h2 className={styles.statNumber}>{stat.number}</h2>
            <p className={styles.statLabel}>{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className={styles.cta}>
      <div className={styles.ctaContent}>
        <h2 className={styles.ctaTitle}>
          Ready to Build the Future of Humanoid Robotics?
        </h2>
        <p className={styles.ctaSubtitle}>
          Join developers worldwide building AI-powered humanoid robots with digital twins.
          Transform your expertise into intelligent robotic systems.
        </p>
        <div className={styles.ctaButtons}>
          <Link className={styles.ctaPrimaryBtn} to="/module1">
            Start Learning Now
          </Link>
          <Link className={styles.ctaSecondaryBtn} to="/module2">
            Explore Simulations
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`Home - ${siteConfig.title}`}
      description="A comprehensive guide to Physical AI and Humanoid Robotics - Master ROS 2, digital twins, and AI integration">
      <HomepageHeader />
      <main>
        <HomepageFeatures />
        <StatsSection />
        <CTASection />
      </main>
    </Layout>
  );
}