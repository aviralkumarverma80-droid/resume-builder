const text = (value) => (typeof value === "string" ? value.trim() : "");

export function calculateAtsScore(resumeData = {}) {
  const experiences = (resumeData.experience || []).filter(
    (item) => text(item.company) || text(item.role) || text(item.description)
  );
  const projects = (resumeData.projects || []).filter(
    (item) => text(item.title) || text(item.techStack) || text(item.description)
  );
  const skills = Array.from(
    new Set(
      Object.values(resumeData.skills || {})
        .flatMap((value) => (typeof value === "string" ? value.split(",") : []))
        .map((skill) => text(skill).toLowerCase())
        .filter(Boolean)
    )
  );
  const summary = text(resumeData.summary);
  const education = (resumeData.education || []).filter(
    (item) => text(item.college) || text(item.degree)
  );
  const measurableText = [
    ...experiences.map((item) => text(item.description)),
    ...projects.map((item) => text(item.description)),
    ...(resumeData.achievements || []).map((item) => text(item.title)),
  ].join(" ");
  const hasMetrics = /\b\d+(?:[.,]\d+)?\s*(?:%|x|\+|k\b|m\b)?/i.test(measurableText);

  const checks = [
    {
      id: "name",
      title: "Professional name",
      points: 8,
      earned: text(resumeData.fullName).length >= 2 ? 8 : 0,
      tip: "Add the full name you use professionally.",
    },
    {
      id: "email",
      title: "Email address",
      points: 8,
      earned: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(resumeData.email)) ? 8 : 0,
      tip: "Add a valid email address, such as name@example.com.",
    },
    {
      id: "phone",
      title: "Phone number",
      points: 6,
      earned: text(resumeData.phone).replace(/\D/g, "").length >= 7 ? 6 : 0,
      tip: "Add a phone number with a country code if you are applying internationally.",
    },
    {
      id: "location",
      title: "Location",
      points: 3,
      earned: text(resumeData.location) ? 3 : 0,
      tip: "Add your city and region for location-based roles.",
    },
    {
      id: "summary",
      title: "Professional summary",
      points: 10,
      earned: summary.length >= 60 ? 10 : summary.length >= 25 ? 6 : summary ? 2 : 0,
      tip: "Write a concise, role-focused summary of at least 60 characters.",
    },
    {
      id: "skills",
      title: "Relevant skills",
      points: 15,
      earned: skills.length >= 5 ? 15 : skills.length >= 3 ? 10 : skills.length ? 5 : 0,
      tip: "Add at least five specific skills that match your target role.",
    },
    {
      id: "experience",
      title: "Work experience",
      points: 20,
      earned: experiences.some(
        (item) => text(item.company) && text(item.role) && text(item.description).length >= 50
      )
        ? 20
        : experiences.some(
            (item) => (text(item.company) || text(item.role)) && text(item.description).length >= 25
          )
          ? 14
          : experiences.some((item) => text(item.company) || text(item.role))
            ? 10
            : experiences.some((item) => text(item.description))
              ? 5
              : 0,
      tip: "Add a role, employer, and accomplishment-focused details to a work entry.",
    },
    {
      id: "education",
      title: "Education",
      points: 10,
      earned: education.some((item) => text(item.college) && text(item.degree))
        ? 10
        : education.length
          ? 6
          : 0,
      tip: "Include both your school or institution and your degree.",
    },
    {
      id: "projects",
      title: "Projects",
      points: 10,
      earned: projects.some(
        (item) => text(item.title) && (text(item.techStack) || text(item.description).length >= 30)
      )
        ? 10
        : projects.some((item) => text(item.title))
          ? 7
          : projects.length
            ? 3
            : 0,
      tip: "Add a named project with its technologies or a concise description.",
    },
    {
      id: "metrics",
      title: "Measurable impact",
      points: 10,
      earned: hasMetrics ? 10 : 0,
      tip: "Quantify a result with numbers, such as time saved, users reached, or percentage gains.",
    },
  ];

  return {
    score: checks.reduce((total, check) => total + check.earned, 0),
    checks: checks.map((check) => ({
      ...check,
      complete: check.earned === check.points,
    })),
  };
}

const resumeSections = {
  summary: ["summary", "professional summary", "profile", "objective"],
  skills: ["skills", "technical skills", "core skills", "core competencies", "competencies"],
  experience: ["experience", "work experience", "professional experience", "employment history"],
  education: ["education", "academic background"],
  projects: ["projects", "personal projects", "selected projects"],
  achievements: ["achievements", "accomplishments", "awards"],
};

function getResumeSections(lines) {
  const headingToSection = new Map(
    Object.entries(resumeSections).flatMap(([section, headings]) =>
      headings.map((heading) => [heading, section])
    )
  );
  const sections = Object.fromEntries(
    Object.keys(resumeSections).map((section) => [section, []])
  );
  let currentSection = null;

  lines.forEach((line) => {
    const heading = line.toLowerCase().replace(/[:\s]+$/, "").trim();
    const section = headingToSection.get(heading);
    if (section) {
      currentSection = section;
    } else if (currentSection) {
      sections[currentSection].push(line);
    }
  });

  return Object.fromEntries(
    Object.entries(sections).map(([section, content]) => [section, content.join(" ").trim()])
  );
}

export function calculateAtsScoreFromText(resumeText) {
  const lines = resumeText
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const text = lines.join(" ");
  const sections = getResumeSections(lines);
  const firstSectionIndex = lines.findIndex((line) =>
    Object.values(resumeSections).flat().includes(line.toLowerCase().replace(/[:\s]+$/, "").trim())
  );
  const header = lines.slice(0, firstSectionIndex < 0 ? lines.length : firstSectionIndex);
  const skills = sections.skills
    .split(/[,;|•·]/)
    .map((skill) => skill.trim())
    .filter((skill) => skill.length > 1);
  const experienceContent = sections.experience;
  const projectContent = sections.projects;
  const measurableText = [experienceContent, projectContent, sections.achievements].join(" ");
  const hasMetrics = /\b\d+(?:[.,]\d+)?\s*(?:%|x|\+|k\b|m\b)?/i.test(measurableText);
  const checks = [
    {
      id: "name",
      title: "Professional name",
      points: 8,
      earned: lines[0] && !/@|https?:\/\/|www\./i.test(lines[0]) && lines[0].split(/\s+/).length >= 2 ? 8 : 0,
      tip: "Place your professional name near the top of the resume.",
    },
    {
      id: "email",
      title: "Email address",
      points: 8,
      earned: /[^\s@]+@[^\s@]+\.[^\s@]+/.test(text) ? 8 : 0,
      tip: "Add a valid email address, such as name@example.com.",
    },
    {
      id: "phone",
      title: "Phone number",
      points: 6,
      earned: /(?:\+?\d[\d\s().-]{5,}\d)/.test(text) ? 6 : 0,
      tip: "Add a phone number with a country code if you are applying internationally.",
    },
    {
      id: "location",
      title: "Location",
      points: 3,
      earned: header.some((line) => /\b(remote|hybrid|on-site)\b|,\s*[A-Z]{2}\b/i.test(line)) ? 3 : 0,
      tip: "Add your city and region for location-based roles.",
    },
    {
      id: "summary",
      title: "Professional summary",
      points: 10,
      earned: sections.summary.length >= 60 ? 10 : sections.summary.length >= 25 ? 6 : sections.summary ? 2 : 0,
      tip: "Include a concise, role-focused professional summary.",
    },
    {
      id: "skills",
      title: "Relevant skills",
      points: 15,
      earned: skills.length >= 5 ? 15 : skills.length >= 3 ? 10 : skills.length ? 5 : 0,
      tip: "List at least five specific skills in a clearly labeled section.",
    },
    {
      id: "experience",
      title: "Work experience",
      points: 20,
      earned: experienceContent.length >= 100 ? 20 : experienceContent.length >= 40 ? 14 : experienceContent ? 10 : 0,
      tip: "Add a work experience section with role details and accomplishments.",
    },
    {
      id: "education",
      title: "Education",
      points: 10,
      earned: sections.education.length >= 20 ? 10 : sections.education ? 6 : 0,
      tip: "Include your school or institution and degree in an education section.",
    },
    {
      id: "projects",
      title: "Projects",
      points: 10,
      earned: projectContent.length >= 30 ? 10 : projectContent ? 7 : 0,
      tip: "Add a named project with its technologies or a concise description.",
    },
    {
      id: "metrics",
      title: "Measurable impact",
      points: 10,
      earned: hasMetrics ? 10 : 0,
      tip: "Quantify a result with numbers, such as time saved, users reached, or percentage gains.",
    },
  ];

  return {
    score: checks.reduce((total, check) => total + check.earned, 0),
    checks: checks.map((check) => ({
      ...check,
      complete: check.earned === check.points,
    })),
  };
}
