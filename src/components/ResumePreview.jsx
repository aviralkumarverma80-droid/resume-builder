import { useContext } from "react";
import { ResumeContext } from "../context/ResumeContext";
import "../styles/resume.css";

function ResumePreview() {
  const { resumeData } = useContext(ResumeContext);
  const fullName = resumeData.fullName || "Your Name";
  const initials = fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const skillItems = Array.from(
    new Set(
      Object.values(resumeData.skills || {})
        .flatMap((value) => (typeof value === "string" ? value.split(",") : []))
        .map((skill) => skill.trim())
        .filter(Boolean)
    )
  );
  const educationItems = (resumeData.education || []).filter(
    (item) => item.college || item.degree || item.branch
  );
  const projectItems = (resumeData.projects || []).filter(
    (item) => item.title || item.description || item.techStack
  );
  const experienceItems = (resumeData.experience || []).filter(
    (item) => item.company || item.role || item.description
  );
  const certificateItems = (resumeData.certificates || []).filter(
    (item) => item.name || item.organization
  );
  const achievementItems = (resumeData.achievements || []).filter((item) => item.title);
  const languageItems = (resumeData.languages || []).filter((item) => item.name);

  return (
    <div className="preview-panel" id="resume-preview">
      <div className="resume-layout">
        <aside className="resume-sidebar" aria-label="Profile and contact information">
          <div className="resume-sidebar-profile">
            {resumeData.profilePhoto ? (
              <img
                className="resume-sidebar-photo"
                src={resumeData.profilePhoto}
                alt={`${fullName} profile`}
              />
            ) : (
              <div className="resume-sidebar-photo-fallback" aria-hidden="true">
                {initials || "R"}
              </div>
            )}
            <h2 className="resume-sidebar-name">{fullName}</h2>
            <p className="resume-sidebar-title">{resumeData.jobTitle || "Professional Title"}</p>
          </div>

          <div className="resume-sidebar-rule" />

          {(resumeData.email || resumeData.phone || resumeData.location) && (
            <section className="resume-sidebar-section">
              <h3>Contact</h3>
              {resumeData.email && (
                <a className="resume-contact-item" href={`mailto:${resumeData.email}`}>
                  <span aria-hidden="true">✉</span>
                  <span>{resumeData.email}</span>
                </a>
              )}
              {resumeData.phone && (
                <a className="resume-contact-item" href={`tel:${resumeData.phone}`}>
                  <span aria-hidden="true">☎</span>
                  <span>{resumeData.phone}</span>
                </a>
              )}
              {resumeData.location && (
                <div className="resume-contact-item">
                  <span aria-hidden="true">⌖</span>
                  <span>{resumeData.location}</span>
                </div>
              )}
            </section>
          )}

          {skillItems.length > 0 && (
            <section className="resume-sidebar-section">
              <h3>Skills</h3>
              <div className="resume-skill-tags">
                {skillItems.map((skill) => <span key={skill}>{skill}</span>)}
              </div>
            </section>
          )}

          {(resumeData.linkedin || resumeData.github || resumeData.portfolio || resumeData.leetcode) && (
            <section className="resume-sidebar-section">
              <h3>Links</h3>
              <div className="resume-sidebar-links">
                {resumeData.linkedin && <a href={resumeData.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
                {resumeData.github && <a href={resumeData.github} target="_blank" rel="noreferrer">GitHub</a>}
                {resumeData.portfolio && <a href={resumeData.portfolio} target="_blank" rel="noreferrer">Portfolio</a>}
                {resumeData.leetcode && <a href={resumeData.leetcode} target="_blank" rel="noreferrer">LeetCode</a>}
              </div>
            </section>
          )}

          {languageItems.length > 0 && (
            <section className="resume-sidebar-section">
              <h3>Languages</h3>
              <div className="resume-sidebar-languages">
                {languageItems.map((language, index) => (
                  <p key={`${language.name}-${index}`}>
                    <strong>{language.name}</strong>
                    {language.proficiency && <span>{language.proficiency}</span>}
                  </p>
                ))}
              </div>
            </section>
          )}
        </aside>

        <div className="resume-main">
          <header className="resume-main-header">
            <h1>{fullName}</h1>
            {resumeData.jobTitle && <p>{resumeData.jobTitle}</p>}
          </header>

          {resumeData.summary && (
            <section className="resume-main-section">
              <h2><span aria-hidden="true">✦</span> Professional Summary</h2>
              <p>{resumeData.summary}</p>
            </section>
          )}

          {educationItems.length > 0 && (
            <section className="resume-main-section">
              <h2><span aria-hidden="true">◆</span> Education</h2>
              {educationItems.map((education, index) => {
                const startYear = education.startYear?.slice(0, 4);
                const endYear = education.endYear?.slice(0, 4);
                const duration = [startYear, endYear].filter(Boolean).join(" – ");

                return (
                  <article className="resume-entry" key={`${education.college}-${index}`}>
                    <div className="resume-entry-heading">
                      <h3>{education.degree || education.college}</h3>
                      {duration && <span>{duration}</span>}
                    </div>
                    {education.degree && education.college && <p>{education.college}</p>}
                    {education.branch && <p>{education.branch}</p>}
                    {education.cgpa && <p>CGPA: {education.cgpa}</p>}
                  </article>
                );
              })}
            </section>
          )}

          {projectItems.length > 0 && (
            <section className="resume-main-section">
              <h2><span aria-hidden="true">▣</span> Projects</h2>
              {projectItems.map((project, index) => (
                <article className="resume-entry" key={`${project.title}-${index}`}>
                  <div className="resume-entry-heading">
                    <h3>{project.title || "Project"}</h3>
                    {project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
                  </div>
                  {project.techStack && <p className="resume-entry-subtitle">{project.techStack}</p>}
                  {project.description && <p>{project.description}</p>}
                  {project.live && <a href={project.live} target="_blank" rel="noreferrer">Live demo ↗</a>}
                </article>
              ))}
            </section>
          )}

          {experienceItems.length > 0 && (
            <section className="resume-main-section">
              <h2><span aria-hidden="true">▰</span> Experience</h2>
              {experienceItems.map((experience, index) => (
                <article className="resume-entry" key={`${experience.company}-${index}`}>
                  <div className="resume-entry-heading">
                    <h3>{experience.role || experience.company}</h3>
                    {experience.company && experience.role && <span>{experience.company}</span>}
                  </div>
                  {experience.type === "internship" && (
                    <p className="resume-entry-subtitle">Internship</p>
                  )}
                  {(experience.startDate || experience.endDate || experience.current) && (
                    <p className="resume-entry-subtitle">
                      {experience.startDate || "—"} – {experience.current ? "Present" : experience.endDate || "—"}
                    </p>
                  )}
                  {experience.location && <p>{experience.location}</p>}
                  {experience.description && <p>{experience.description}</p>}
                </article>
              ))}
            </section>
          )}

          {certificateItems.length > 0 && (
            <section className="resume-main-section">
              <h2><span aria-hidden="true">✧</span> Certifications</h2>
              {certificateItems.map((certificate, index) => (
                <article className="resume-entry resume-entry-heading" key={`${certificate.name}-${index}`}>
                  <div>
                    <h3>{certificate.name}</h3>
                    {certificate.organization && <p>{certificate.organization}</p>}
                  </div>
                  {certificate.year && <span>{certificate.year}</span>}
                </article>
              ))}
            </section>
          )}

          {achievementItems.length > 0 && (
            <section className="resume-main-section">
              <h2><span aria-hidden="true">★</span> Achievements</h2>
              <ul className="resume-achievements">
                {achievementItems.map((achievement, index) => (
                  <li key={`${achievement.title}-${index}`}>{achievement.title}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResumePreview;
