import React, { useEffect, useState } from "react";
import Snowfall from "react-snowfall";
import {
  Check,
  FileText,
  Github,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Phone,
  Send,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { EXPERIENCE, PROFILE, PROJECTS, SKILLS } from "./data/portfolio";
import Scene3D from "./components/Scene3D";
import ProjectModal from "./components/ProjectModal";
import ProjectMockup from "./components/ProjectMockup";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeSkill, setActiveSkill] = useState(SKILLS[0]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formState, setFormState] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, []);

  const handleNavClick = () => setMenuOpen(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setFormState({ name: "", email: "", message: "" });
    setTimeout(() => setSent(false), 4500);
  };

  return (
    <div className="portfolio-root">
      {theme === "dark" && (
        <div className="night-sky-layer" aria-hidden="true">
          <Snowfall
            snowflakeCount={110}
            color="#e0f2fe"
            radius={[0.8, 2.8]}
            speed={[1.1, 2.8]}
            wind={[-0.3, 0.7]}
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100vh",
              pointerEvents: "none",
            }}
          />
        </div>
      )}

      <Scene3D
        skills={SKILLS}
        activeSkill={activeSkill}
        onSelectSkill={setActiveSkill}
        soundEnabled={soundEnabled}
        theme={theme}
      />

      {/* Top Navigation matching layout screenshot */}
      <header className="top-nav">
        <a href="#hero" className="brand-name" onClick={handleNavClick}>
          {PROFILE.brand}
        </a>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? "Mute keyboard sound" : "Enable keyboard sound"}
            title={soundEnabled ? "Sound: On" : "Sound: Off"}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            className="menu-trigger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span>{menuOpen ? "close" : "menu"}</span>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Frosted Drop-Down Menu Overlay matching Dark Portfolio Menu Overlay screenshot */}
      {menuOpen && (
        <div className="menu-overlay" role="dialog" aria-label="Site navigation">
          <nav className="menu-overlay-grid">
            <a href="#hero" onClick={handleNavClick}>HOME</a>
            <a href="#about" onClick={handleNavClick}>ABOUT</a>
            <a href="#skills" onClick={handleNavClick}>SKILLS</a>
            <a href="#projects" onClick={handleNavClick}>PROJECTS</a>
            <a href="#experience" onClick={handleNavClick}>EXPERIENCE</a>
            <a href="#contact" onClick={handleNavClick}>CONTACT</a>
          </nav>
        </div>
      )}

      <main>
        {/* Hero Section */}
        <section id="hero" className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="hero-greet">Hi, I am</p>
              <h1 className="hero-name">
                {PROFILE.firstName}
                <br />
                <span className="gold-text">{PROFILE.lastName}</span>
              </h1>
              <p className="hero-role">{PROFILE.role}</p>

              <div className="hero-buttons">
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-white"
                >
                  <FileText size={16} />
                  Resume
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-icon-square"
                  aria-label="GitHub"
                >
                  <Github size={18} />
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-icon-square"
                  aria-label="LinkedIn"
                >
                  <Linkedin size={18} />
                </a>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="btn-icon-square"
                  aria-label="Email"
                >
                  <Mail size={18} />
                </a>
              </div>
            </div>

            <div className="hero-keyboard-space" aria-hidden="true" />
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="section-pad">
          <div className="container about-grid">
            <div className="about-spacer" aria-hidden="true" />
            <div className="about-card">
              <span className="eyebrow">01 / ABOUT</span>
              <h2>Engineering reliable full-stack software.</h2>
              <p>{PROFILE.about}</p>
              <div className="about-stats">
                <div>
                  <strong>05+</strong>
                  <span>Shipped Projects</span>
                </div>
                <div>
                  <strong>75%</strong>
                  <span>AI Query Accuracy</span>
                </div>
                <div>
                  <strong>7.4/10</strong>
                  <span>B.Tech CGPA</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Skills Section (Tilted 3D Text + Interactive Sound 3D Keyboard) */}
        <section id="skills" className="skills-section">
          <div className="container">
            <div className="skills-head">
              <h2 className="metallic-title">SKILLS</h2>
              <p className="skills-hint">
                (hint: press a key on your keyboard or click any 3D keycap)
              </p>
            </div>

            <div className="skills-stage-grid">
              <div className="skills-readout">
                {activeSkill && (
                  <div className="tilted-skill" key={activeSkill.id}>
                    <span className="skill-key-badge">
                      KEY [{activeSkill.keyHint}]
                    </span>
                    <h3>{activeSkill.name}</h3>
                    <p>{activeSkill.description}</p>
                  </div>
                )}
              </div>

              <div className="skills-keyboard-space" aria-hidden="true" />
            </div>

            <div className="key-legend-pills" aria-label="Keyboard shortcuts">
              {SKILLS.map((sk) => (
                <button
                  key={sk.id}
                  type="button"
                  className={`legend-chip ${activeSkill?.id === sk.id ? "is-selected" : ""}`}
                  onClick={() => setActiveSkill(sk)}
                >
                  <span className="legend-key">{sk.keyHint}</span>
                  <span>{sk.keyLabel}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Projects Section (3x2 Dark Cards Grid matching screenshot) */}
        <section id="projects" className="section-pad">
          <div className="container">
            <h2 className="metallic-title center-title">Projects</h2>

            <div className="projects-grid">
              {PROJECTS.map((project) => (
                <article
                  key={project.id}
                  className="project-card"
                  onClick={() => setSelectedProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                >
                  <div className="project-media">
                    {project.image ? (
                      <img src={project.image} alt={project.title} loading="lazy" />
                    ) : (
                      <ProjectMockup type={project.mockupType} />
                    )}
                    <div className="project-scrim" />
                    <div className="project-overlay-info">
                      <h3>{project.title}</h3>
                      <span className="category-pill">{project.category}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Experience & Education */}
        <section id="experience" className="section-pad">
          <div className="container">
            <h2 className="metallic-title center-title">Experience</h2>

            <div className="experience-stack">
              {EXPERIENCE.map((item) => (
                <article className="exp-card" key={item.role}>
                  <div className="exp-head">
                    <div>
                      <h3>{item.role}</h3>
                      <p className="exp-company">{item.company}</p>
                    </div>
                    <span className={`exp-period ${item.current ? "is-current" : ""}`}>
                      {item.current && <span className="live-dot" aria-hidden="true" />}
                      {item.period}
                    </span>
                  </div>
                  <ul>
                    {item.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <div className="tag-list">
                    {item.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="section-pad">
          <div className="container">
            <h2 className="metallic-title center-title">
              LET&apos;S WORK
              <br />
              TOGETHER
            </h2>

            <div className="contact-grid">
              <form className="contact-form" onSubmit={handleSubmit}>
                <h3>Contact Form</h3>
                <p className="contact-sub">
                  Contact me at{" "}
                  <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a> or{" "}
                  <a href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}>{PROFILE.phone}</a>.
                </p>

                <div className="form-row">
                  <div className="field">
                    <label htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      required
                      placeholder="Your Name"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="message">Your Message</label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    placeholder="Tell me about your project or role..."
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn-gold w-full">
                  {sent ? (
                    <>
                      <Check size={16} />
                      Message Queued — Thanks!
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Message
                    </>
                  )}
                </button>
              </form>

              <div className="contact-keyboard-space" aria-hidden="true" />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-row">
          <p>© 2026 {PROFILE.name}. All rights reserved.</p>
          <div className="footer-icons">
            <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <Github size={18} />
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <Linkedin size={18} />
            </a>
            <a href={`mailto:${PROFILE.email}`} aria-label="Email">
              <Mail size={18} />
            </a>
            <a href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`} aria-label="Phone">
              <Phone size={18} />
            </a>
          </div>
          <a href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer" className="footer-link">
            Resume PDF
          </a>
        </div>
      </footer>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
