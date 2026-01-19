
// lib/resumeParser.js

const SECTION_HEADERS = [
  "education",
  "projects",
  "experience",
  "internship",
  "skills",
  "certificates",
];

const SKILLS = [
  "python",
  "java",
  "c",
  "c++",
  "javascript",
  "react",
  "node",
  "sql",
  "mongodb",
  "mysql",
  "html",
  "css",
  "machine learning",
  "streamlit",
  "git",
  "rest",
];

// helper: check if a new section starts
function isNewSection(line) {
  return SECTION_HEADERS.some(section =>
    line.toLowerCase().startsWith(section)
  );
}
/*
export function parseResume(text) {
  const lines = text
    .split("\n")
    .map(l => l.trim())
    .filter(Boolean);

  let currentSection = null;

  let education = [];
  let experience = [];
  let skills = [];

  //  Phone
  const phoneMatch = text.match(/(\+91[\s-]?\d{10}|\b\d{10}\b)/);
  const phone = phoneMatch ? phoneMatch[0] : null;

  for (const line of lines) {
    const lower = line.toLowerCase();

    // ---- Detect section headers ----
    if (lower.startsWith("education")) {
      currentSection = "education";
      continue;
    }

    if (lower.startsWith("experience") || lower.startsWith("internship")) {
      currentSection = "experience";
      continue;
    }

    if (lower.startsWith("skills")) {
      currentSection = "skills";
      continue;
    }

    // ---- Stop section when a new one appears ----
    if (isNewSection(lower)) {
      currentSection = null;
      continue;
    }

    // ---- Collect section content ----
    if (currentSection === "education") {
      education.push(line);
    }

    if (currentSection === "experience") {
      experience.push(line);
    }

    if (currentSection === "skills") {
      skills.push(line);
    }
  }

  // Normalize skills (match from predefined list)
  const extractedSkills = SKILLS.filter(skill =>
    text.toLowerCase().includes(skill)
  );

  return {
    phone,
    education: education.join("\n"),
    experience: experience.join("\n"),
    skills: extractedSkills,
  };
}
*/

// lib/resumeParser.js

export async function parseResume(text, supabase) {
  const lowerText = text.toLowerCase();

  //  PHONE NUMBER
  const phoneMatch = text.match(/(\+91[\s-]?\d{10}|\d{10})/);
  const phone = phoneMatch ? phoneMatch[0] : null;

  //  FETCH SKILLS FROM DB (KEYWORDS TABLE)
  const { data: keywords, error } = await supabase
    .from("keywords")
    .select("keyword");

  if (error) {
    console.error("Keyword fetch error:", error);
    return { phone, skills: [], education: null, experience: null };
  }

  //  MATCH SKILLS
  const skills = keywords
    .map(k => k.keyword)
    .filter(skill => lowerText.includes(skill.toLowerCase()));

  //  EDUCATION (bounded)
  const educationMatch = text.match(
    /(Education[\s\S]*?)(Projects|Experience|Internship|Skills|Certificates|$)/i
  );
  const education = educationMatch ? educationMatch[1].trim() : null;

  //  EXPERIENCE / INTERNSHIP
  const experienceMatch = text.match(
    /(Experience|Internship)[\s\S]*?(Skills|Certificates|$)/i
  );
  const experience = experienceMatch ? experienceMatch[0].trim() : null;

  return {
    phone,
    skills,
    education,
    experience
  };
}
