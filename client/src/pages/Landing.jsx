import { Link } from 'react-router-dom'

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 19V9m0 4c-4.2 0-6.2-2.1-6.2-5.8C9.4 7.2 12 9 12 13Zm0-1c0-4.2 2.2-6.5 6.2-6.5 0 4.1-2.1 6.5-6.2 6.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 19h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </span>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function DashboardPreview() {
  return (
    <div className="hero-visual" aria-label="Preview of the ClubHive club dashboard">
      <div className="visual-orbit" />
      <div className="dashboard-card">
        <div className="dashboard-topbar">
          <div className="dashboard-mini-brand">
            <span className="mini-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 19V9m0 4c-4.2 0-6.2-2.1-6.2-5.8C9.4 7.2 12 9 12 13Zm0-1c0-4.2 2.2-6.5 6.2-6.5 0 4.1-2.1 6.5-6.2 6.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M8 19h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            ClubHive
          </div>
          <div className="dashboard-user">JD</div>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-welcome">
            <div>
              <p>Monday, December 7</p>
              <h3>Your campus at a glance</h3>
            </div>
            <span className="dashboard-add">+ New event</span>
          </div>

          <div className="dashboard-stats">
            <div className="stat-tile">
              <span>My clubs</span>
              <strong>04 <small>+1</small></strong>
            </div>
            <div className="stat-tile">
              <span>Upcoming</span>
              <strong>08</strong>
            </div>
            <div className="stat-tile">
              <span>People joined</span>
              <strong>126 <small>↑ 18%</small></strong>
            </div>
          </div>

          <div className="dashboard-lower">
            <div className="chart-panel">
              <div className="panel-heading">
                Community activity <small>This week⌄</small>
              </div>
              <div className="chart-bars" aria-hidden="true">
                <span className="chart-bar" style={{ height: '34%' }} />
                <span className="chart-bar" style={{ height: '52%' }} />
                <span className="chart-bar" style={{ height: '42%' }} />
                <span className="chart-bar" style={{ height: '74%' }} />
                <span className="chart-bar" style={{ height: '59%' }} />
                <span className="chart-bar" style={{ height: '91%' }} />
                <span className="chart-bar" style={{ height: '67%' }} />
              </div>
            </div>

            <div className="upcoming-panel">
              <div className="panel-heading">Next up</div>
              <div className="event-card-mini">
                <div className="event-date"><small>Dec</small><strong>11</strong></div>
                <div className="event-card-copy">
                  <p>Design Society</p>
                  <strong>Make it matter<br />creative night</strong>
                  <span>5:30 PM · Arts Hall</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="floating-note">
        <span className="note-icon">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3.5 14.6 9l6.1.9-4.4 4.3 1 6.1-5.3-2.9-5.4 2.9 1-6.1-4.4-4.3L9.3 9 12 3.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        </span>
        <span><strong>More happening here</strong><span>12 new events this week</span></span>
      </div>
    </div>
  )
}

const features = [
  {
    className: 'feature-icon-green',
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7.5h16M7 3.5v8m10-8v8M5.5 5.5h13A1.5 1.5 0 0 1 20 7v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V7a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
    title: 'Make events easy',
    text: 'Plan the details, share the invite, and keep everyone in the loop — all from one simple space.',
  },
  {
    className: 'feature-icon-coral',
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 20v-1.7a3.3 3.3 0 0 0-3.3-3.3H6.3A3.3 3.3 0 0 0 3 18.3V20m16 0v-1.7a3.3 3.3 0 0 0-2.5-3.2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm8-7.5a4 4 0 0 1 0 7.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
    title: 'Find your people',
    text: 'Discover clubs that match what you love, meet your future crew, and feel at home on campus.',
  },
  {
    className: 'feature-icon-lilac',
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 19.5V12m5 7.5V5m5 14.5v-10m5 10V3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><path d="M3 20.5h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
    title: 'See your impact',
    text: 'Celebrate the turnouts, the new faces, and all the small wins that make a great community.',
  },
]

const events = [
  {
    className: 'event-art-tech',
    tag: 'Build something',
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" /></svg>,
    day: 'FRI, DEC 11',
    time: '5:30 PM',
    title: 'Campus Build Night',
    club: 'Tech Collective',
    attendees: '32 going',
  },
  {
    className: 'event-art-art',
    tag: 'Make & connect',
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14.5 6.5 3 3m-12 8.5 3-.8 10.1-10.1a2.1 2.1 0 0 0-3-3L5.5 14.2l-.8 3.8Zm0 0 3-.8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 21h16" stroke="currentColor" strokeLinecap="round" /></svg>,
    day: 'SAT, DEC 12',
    time: '2:00 PM',
    title: 'Make It Matter',
    club: 'Design Society',
    attendees: '18 going',
  },
  {
    className: 'event-art-music',
    tag: 'After hours',
    icon: <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 18V5l12-2v13M9 18c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2Zm12-2c0 1.1-1.3 2-3 2s-3-.9-3-2 1.3-2 3-2 3 .9 3 2ZM9 9l12-2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" /></svg>,
    day: 'SUN, DEC 13',
    time: '7:00 PM',
    title: 'Sounds Like Saturday',
    club: 'Campus Music Club',
    attendees: '54 going',
  },
]

function Landing() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="ClubHive home">
          <BrandMark />
          <span>ClubHive</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#campus-events">Campus life</a>
          <a href="#about">Why ClubHive</a>
        </nav>
        <div className="header-actions">
          <Link className="header-login" to="/login">Log in</Link>
          <Link className="button button-primary" to="/login">Get started <ArrowIcon /></Link>
        </div>
      </header>

      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> Your campus, more connected</p>
            <h1>Find your people.<span>Make your mark.</span></h1>
            <p className="hero-description">The best parts of campus happen together. Discover clubs, show up to events, and turn “we should” into “we did.”</p>
            <div className="hero-buttons">
              <Link className="button button-primary" to="/login">Explore your campus <ArrowIcon /></Link>
              <a className="text-link" href="#how-it-works">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" /><path d="m10 8.5 5 3.5-5 3.5v-7Z" fill="currentColor" /></svg>
                See how it works
              </a>
            </div>
            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true">
                <span className="avatar avatar-one">A</span>
                <span className="avatar avatar-two">M</span>
                <span className="avatar avatar-three">J</span>
                <span className="avatar avatar-four">S</span>
              </div>
              <div className="proof-copy"><strong>Good things grow together</strong>Join a campus full of possibility</div>
            </div>
          </div>
          <DashboardPreview />
        </section>

        <div className="community-strip" aria-label="Campus communities">
          <div className="community-inner">
            <p>From first hello to lifelong friends, it starts with finding your place.</p>
            <span className="campus-name"><span>✳</span> THE MAKERS GUILD</span>
            <span className="campus-name"><span>◈</span> CAMPUS COLLECTIVE</span>
            <span className="campus-name"><span>✦</span> OPEN STUDIO</span>
            <span className="campus-name"><span>⌘</span> TECH SOCIETY</span>
          </div>
        </div>

        <section className="features-section" id="how-it-works">
          <div className="section-wrap">
            <div className="section-heading">
              <p className="eyebrow"><span className="eyebrow-dot" /> A better kind of campus hub</p>
              <h2>Less scrolling.<br />More showing up.</h2>
              <p>ClubHive brings your campus communities into one welcoming place, so it’s easy to go from curious to involved.</p>
            </div>
            <div className="feature-grid">
              {features.map((feature) => (
                <article className="feature-card" key={feature.title}>
                  <span className={`feature-icon ${feature.className}`}>{feature.icon}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="events-section" id="campus-events">
          <div className="section-wrap">
            <div className="events-heading">
              <div>
                <p className="eyebrow"><span className="eyebrow-dot" /> Your next story starts here</p>
                <h2>Little plans.<br />Big campus energy.</h2>
              </div>
              <p>Meet the people behind the posters. Find an event that sounds like you and make a night of it.</p>
            </div>
            <div className="event-grid">
              {events.map((event) => (
                <article className="event-card" key={event.title}>
                  <div className={`event-art ${event.className}`}>
                    <span className="event-pill">{event.tag}</span>
                    {event.icon}
                  </div>
                  <div className="event-info">
                    <div className="event-meta"><span>{event.day}</span><span>{event.time}</span></div>
                    <h3>{event.title}</h3>
                    <p>Hosted by {event.club}</p>
                    <div className="event-join"><span>{event.attendees} · Come as you are</span><ArrowIcon /></div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section" id="about">
          <div className="closing-card">
            <div className="closing-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> There’s a place for you here</p>
              <h2>Make this year<br />feel a little bigger.</h2>
              <p>Your people, your passions, your campus. It all starts with one hello.</p>
            </div>
            <Link className="button" to="/login">Find your community <ArrowIcon /></Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <Link className="brand" to="/">
          <BrandMark />
          <span>ClubHive</span>
        </Link>
        <span className="footer-copy">Made for the moments that bring us together.</span>
        <nav className="footer-links" aria-label="Footer navigation">
          <a href="#how-it-works">About</a>
          <a href="#campus-events">Events</a>
          <Link to="/login">Sign in</Link>
        </nav>
      </footer>
    </div>
  )
}

export default Landing
