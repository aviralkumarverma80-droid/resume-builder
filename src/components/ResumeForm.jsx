import PersonalInfo from "./PersonalInfo";
import MarqueeText from "./MarqueeText";
import ProfilePhoto from "./ProfilePhoto";
import ProfessionalSummary from "./ProfessionalSummary";
import Education from "./Education";
import Skills from "./Skills";
import Projects from "./Projects";
import Experience from "./Experience";
import Certificates from "./Certificates";
import Achievements from "./Achievements";
import Languages from "./Languages";
import { useContext, useEffect, useRef, useState } from "react";
import { ResumeContext } from "../context/ResumeContext";

import "../styles/form.css";

const sectionIds = [
  "profile-photo",
  "personal-info",
  "summary",
  "education",
  "skills",
  "projects",
  "experience",
  "certificates",
  "achievements",
  "languages",
];

function ResumeForm() {
  const { resumeData } = useContext(ResumeContext);
  const formContentRef = useRef(null);
  const [activeSection, setActiveSection] = useState("profile-photo");
  const editorSections = [
    { id: "personal-info", label: "Basics", complete: Boolean(resumeData.fullName || resumeData.email) },
    { id: "profile-photo", label: "Photo", complete: Boolean(resumeData.profilePhoto) },
    { id: "summary", label: "Summary", complete: Boolean(resumeData.summary) },
    { id: "education", label: "Education", complete: Boolean(resumeData.education?.some((item) => item.college)) },
    { id: "skills", label: "Skills", complete: Boolean(resumeData.skills?.languages) },
    { id: "projects", label: "Projects", complete: Boolean(resumeData.projects?.some((item) => item.title)) },
    { id: "experience", label: "Experience", complete: Boolean(resumeData.experience?.some((item) => item.company)) },
    { id: "certificates", label: "Certs", complete: Boolean(resumeData.certificates?.some((item) => item.name)) },
    { id: "achievements", label: "Awards", complete: Boolean(resumeData.achievements?.some((item) => item.title)) },
    { id: "languages", label: "Languages", complete: Boolean(resumeData.languages?.some((item) => item.name)) },
  ];
  const completed = [
    resumeData.fullName,
    resumeData.summary,
    resumeData.education?.[0]?.college,
    resumeData.skills?.languages,
    resumeData.projects?.[0]?.title,
    resumeData.experience?.[0]?.company,
  ].filter(Boolean).length;
  const completion = Math.round((completed / 6) * 100);

  useEffect(() => {
    const root = formContentRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];

        if (visibleSection) setActiveSection(visibleSection.target.id);
      },
      { root, rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  const jumpToSection = (sectionId) => {
    const root = formContentRef.current;
    const target = document.getElementById(sectionId);
    if (!root || !target) return;

    const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
    root.scrollTo({ top, behavior: "smooth" });
    setActiveSection(sectionId);
  };

  return (
    <aside className="form-panel">
      <div className="form-panel-heading">
        <div>
          <span className="panel-eyebrow"><MarqueeText>Resume details</MarqueeText></span>
          <h2><MarqueeText>Build your profile</MarqueeText></h2>
        </div>
        <div className="completion-ring" style={{ "--completion": `${completion * 3.6}deg` }}>
          <span>{completion}%</span>
        </div>
      </div>
      <div className="form-progress">
        <span style={{ width: `${completion}%` }} />
      </div>

      <nav className="editor-section-nav" aria-label="Resume sections">
        {editorSections.map((section, index) => (
          <button
            className={`editor-section-link${activeSection === section.id ? " active" : ""}${section.complete ? " complete" : ""}`}
            key={section.id}
            type="button"
            aria-current={activeSection === section.id ? "step" : undefined}
            onClick={() => jumpToSection(section.id)}
          >
            <span className="editor-step-number">
              {section.complete ? "✓" : String(index + 1).padStart(2, "0")}
            </span>
            {section.label}
          </button>
        ))}
      </nav>

      <div className="form-content" ref={formContentRef}>
        <ProfilePhoto />
        <PersonalInfo />
        <ProfessionalSummary />
        <Education />
        <Skills />
        <Projects />
        <Experience />
        <Certificates />
        <Achievements />
        <Languages />
      </div>

    </aside>
  );
}

export default ResumeForm;