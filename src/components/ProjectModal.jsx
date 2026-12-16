import React, { useEffect } from "react";
import { ArrowUpRight, CheckCircle2, Github, X } from "lucide-react";
import ProjectMockup from "./ProjectMockup";

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`modal-title-${project.id}`}
      >
        <header className="modal-head">
          <div>
            <span className="modal-pill">{project.category}</span>
            <h3 id={`modal-title-${project.id}`}>{project.title}</h3>
          </div>
          <div className="modal-actions">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold btn-sm"
              >
                <Github size={15} />
                GitHub
                <ArrowUpRight size={14} />
              </a>
            )}
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close project details"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="modal-body">
          {project.image ? (
            <div className="modal-media">
              <img src={project.image} alt={project.title} />
            </div>
          ) : (
            <div className="modal-media modal-mockup-wrap">
              <ProjectMockup type={project.mockupType} />
            </div>
          )}

          <p className="modal-desc">{project.shortDesc}</p>

          <div className="modal-highlights">
            <h4>Engineering Highlights</h4>
            <ul>
              {project.highlights.map((h) => (
                <li key={h}>
                  <CheckCircle2 size={16} className="hl-icon" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="tag-list">
            {project.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
