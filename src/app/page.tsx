import Link from 'next/link';
import styles from './page.module.css';

export default function LandingPage() {
  return (
    <div className={styles.landing}>
      {/* Animated Background Orbs */}
      <div className={styles['landing-bg']}>
        <div className={styles['landing-bg-orb']} />
        <div className={styles['landing-bg-orb']} />
        <div className={styles['landing-bg-orb']} />
      </div>

      {/* Navbar */}
      <nav className={styles['landing-nav']}>
        <div className={styles['landing-logo']}>
          <div className={styles['landing-logo-icon']}>🤝</div>
          <span className={styles['landing-logo-text']}>SevaLink</span>
        </div>
        <div className={styles['landing-nav-links']}>
          <Link href="/sign-in" className="btn btn-ghost" id="nav-login-btn">
            Sign In
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={styles['landing-hero']}>
        <div className={styles['hero-badge']}>
          <span className={styles['hero-badge-dot']} />
          AI-Powered Coordination Platform
        </div>

        <h1 className={styles['hero-title']}>
          Connect. Coordinate.{' '}
          <span className={styles['hero-title-gradient']}>Create Impact.</span>
        </h1>

        <p className={styles['hero-subtitle']}>
          SevaLink uses AI to match volunteers with critical community needs in
          real-time. Predict disasters, respond faster, and track every action
          from field to resolution.
        </p>

        <div className={styles['hero-buttons']}>
          <Link
            href="/sign-in?role=volunteer"
            className={`${styles['hero-btn']} ${styles['hero-btn-volunteer']}`}
            id="hero-volunteer-btn"
          >
            🙋 Volunteer Login
          </Link>
          <Link
            href="/sign-in?role=admin"
            className={`${styles['hero-btn']} ${styles['hero-btn-admin']}`}
            id="hero-admin-btn"
          >
            🛡️ Admin Login
          </Link>
        </div>

        <div className={styles['hero-stats']}>
          <div className={styles['hero-stat']}>
            <div className={styles['hero-stat-value']}>2.4K+</div>
            <div className={styles['hero-stat-label']}>Volunteers</div>
          </div>
          <div className={styles['hero-stat']}>
            <div className={styles['hero-stat-value']}>850+</div>
            <div className={styles['hero-stat-label']}>Issues Resolved</div>
          </div>
          <div className={styles['hero-stat']}>
            <div className={styles['hero-stat-value']}>98%</div>
            <div className={styles['hero-stat-label']}>Response Rate</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles['features-section']}>
        <div className={styles['features-grid']}>
          <div className={`${styles['feature-card']} glass-card animate-fade-in-up stagger-1`}>
            <div className={styles['feature-icon']}>🧠</div>
            <h3 className={styles['feature-title']}>AI Issue Analysis</h3>
            <p className={styles['feature-desc']}>
              Upload photos of field issues and let AI classify severity,
              category, and recommend immediate actions.
            </p>
          </div>
          <div className={`${styles['feature-card']} glass-card animate-fade-in-up stagger-2`}>
            <div className={styles['feature-icon']}>🔮</div>
            <h3 className={styles['feature-title']}>Predictive Heatmap</h3>
            <p className={styles['feature-desc']}>
              Forecast high-risk areas before disasters strike using historical
              data and AI-powered pattern recognition.
            </p>
          </div>
          <div className={`${styles['feature-card']} glass-card animate-fade-in-up stagger-3`}>
            <div className={styles['feature-icon']}>💫</div>
            <h3 className={styles['feature-title']}>Smart Matching</h3>
            <p className={styles['feature-desc']}>
              Swipe-based task matching connects the right volunteers to the
              right tasks based on skills and location.
            </p>
          </div>
          <div className={`${styles['feature-card']} glass-card animate-fade-in-up stagger-4`}>
            <div className={styles['feature-icon']}>📡</div>
            <h3 className={styles['feature-title']}>Real-Time Tracking</h3>
            <p className={styles['feature-desc']}>
              Monitor every volunteer, task, and issue from a unified command
              center with live updates.
            </p>
          </div>
          <div className={`${styles['feature-card']} glass-card animate-fade-in-up stagger-5`}>
            <div className={styles['feature-icon']}>🔔</div>
            <h3 className={styles['feature-title']}>Instant Notifications</h3>
            <p className={styles['feature-desc']}>
              Push alerts for new assignments, team updates, and completion
              milestones keep everyone in sync.
            </p>
          </div>
          <div className={`${styles['feature-card']} glass-card animate-fade-in-up stagger-6`}>
            <div className={styles['feature-icon']}>📸</div>
            <h3 className={styles['feature-title']}>Before & After</h3>
            <p className={styles['feature-desc']}>
              Document impact with photo evidence, completion ratings, and
              volunteer feedback for full accountability.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
