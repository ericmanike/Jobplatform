import { dateRange, templateLayout } from "@/lib/resume";
import type { Resume } from "@/lib/types";

const lines = (text: string) =>
  text
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const cleanUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * The printable resume. Used for the live preview, the template thumbnails,
 * the PDF download and the employer's view of an application.
 * Sidebar templates move contact details, skills, languages and certifications into a side column.
 */
export function ResumeDocument({ resume, className = "" }: { resume: Resume; className?: string }) {
  const layout = templateLayout(resume.template);
  const withSidebar = layout !== "single";

  const contact = [resume.email, resume.phone, resume.location].filter(Boolean);
  const links = [resume.linkedin_url, resume.portfolio_url].filter(Boolean).map(cleanUrl);
  const experience = resume.experience.filter((item) => item.role || item.organization);
  const education = resume.education.filter((item) => item.institution);
  const projects = resume.projects.filter((item) => item.name);
  const certifications = resume.certifications.filter((item) => item.name);
  const languages = resume.languages.filter((item) => item.name);
  const references = resume.references.filter((item) => item.name);

  const summary = resume.summary.trim() && (
    <section className="resume-sec">
      <h2>Profile</h2>
      <p className="resume-pre">{resume.summary.trim()}</p>
    </section>
  );

  const experienceSection = experience.length > 0 && (
    <section className="resume-sec">
      <h2>Experience</h2>
      <div className="resume-entries">
        {experience.map((item) => (
          <div key={item.id} className="resume-entry">
            <div className="resume-entry-head">
              <h3>
                {item.role}
                {item.organization && <span>, {item.organization}</span>}
              </h3>
              <span className="resume-dates">{dateRange(item.start, item.end, item.current)}</span>
            </div>
            {item.location && <p className="resume-meta">{item.location}</p>}
            {lines(item.description).length > 0 && (
              <ul>
                {lines(item.description).map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );

  const educationSection = education.length > 0 && (
    <section className="resume-sec">
      <h2>Education</h2>
      <div className="resume-entries">
        {education.map((item) => (
          <div key={item.id} className="resume-entry">
            <div className="resume-entry-head">
              <h3>
                {[item.qualification, item.field].filter(Boolean).join(" ") || item.institution}
                {(item.qualification || item.field) && <span>, {item.institution}</span>}
              </h3>
              <span className="resume-dates">{dateRange(item.start, item.end)}</span>
            </div>
            {item.grade && <p className="resume-meta">{item.grade}</p>}
            {item.details && <p className="resume-pre">{item.details}</p>}
          </div>
        ))}
      </div>
    </section>
  );

  const projectsSection = projects.length > 0 && (
    <section className="resume-sec">
      <h2>Projects</h2>
      <div className="resume-entries">
        {projects.map((item) => (
          <div key={item.id} className="resume-entry">
            <div className="resume-entry-head">
              <h3>{item.name}</h3>
              {item.link && <span className="resume-dates">{cleanUrl(item.link)}</span>}
            </div>
            {item.description && <p className="resume-pre">{item.description}</p>}
          </div>
        ))}
      </div>
    </section>
  );

  const skillsSection = resume.skills.length > 0 && (
    <section className="resume-sec">
      <h2>Skills</h2>
      {withSidebar ? (
        <ul className="resume-plain">
          {resume.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      ) : (
        <p className="resume-skills">{resume.skills.join(" · ")}</p>
      )}
    </section>
  );

  const certificationsSection = certifications.length > 0 && (
    <section className="resume-sec">
      <h2>Certifications</h2>
      <ul className="resume-plain">
        {certifications.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong>
            {[item.issuer, item.year].filter(Boolean).length > 0 && (
              <span> · {[item.issuer, item.year].filter(Boolean).join(", ")}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );

  const languagesSection = languages.length > 0 && (
    <section className="resume-sec">
      <h2>Languages</h2>
      <ul className="resume-plain">
        {languages.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> · {item.level}
          </li>
        ))}
      </ul>
    </section>
  );

  const referencesSection = (resume.references_on_request || references.length > 0) && (
    <section className="resume-sec">
      <h2>References</h2>
      {resume.references_on_request || references.length === 0 ? (
        <p>Available on request.</p>
      ) : (
        <div className="resume-references">
          {references.map((item) => (
            <div key={item.id}>
              <strong>{item.name}</strong>
              <span>{[item.position, item.organization].filter(Boolean).join(", ")}</span>
              <span>{item.contact}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  const header = (
    <header className="resume-head">
      <h1>{resume.full_name || "Your name"}</h1>
      {resume.headline && <p className="resume-headline">{resume.headline}</p>}
      {!withSidebar && (contact.length > 0 || links.length > 0) && (
        <p className="resume-contact">
          {[...contact, ...links].map((item, index) => (
            <span key={index}>{item}</span>
          ))}
        </p>
      )}
    </header>
  );

  const classes = `resume-doc resume-${resume.template} layout-${layout} ${className}`.trim();

  if (withSidebar) {
    return (
      <article className={classes} aria-label={`Resume of ${resume.full_name}`}>
        <aside className="resume-side">
          {(contact.length > 0 || links.length > 0) && (
            <section className="resume-sec">
              <h2>Contact</h2>
              <ul className="resume-plain">
                {[...contact, ...links].map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </section>
          )}
          {skillsSection}
          {languagesSection}
          {certificationsSection}
        </aside>
        <div className="resume-main">
          {header}
          {summary}
          {experienceSection}
          {educationSection}
          {projectsSection}
          {referencesSection}
        </div>
      </article>
    );
  }

  return (
    <article className={classes} aria-label={`Resume of ${resume.full_name}`}>
      {header}
      {summary}
      {experienceSection}
      {educationSection}
      {projectsSection}
      {skillsSection}
      {(certificationsSection || languagesSection) && (
        <div className="resume-two-col">
          {certificationsSection}
          {languagesSection}
        </div>
      )}
      {referencesSection}
    </article>
  );
}
