const tools = [
  { id: 'aws', name: 'AWS' },
  { id: 'aws-lambda', name: 'Lambda' },
  { id: 'python', name: 'Python' },
  { id: 'typescript', name: 'TypeScript' },
  { id: 'nodejs', name: 'Node.js' },
  { id: 'fastapi', name: 'FastAPI' },
  { id: 'docker', name: 'Docker' },
  { id: 'github-actions', name: 'GitHub Actions' },
];

// AI Practitioner: exam passed, credential not issued yet; add its Credly link as href once it arrives
const credentials = [
  { name: 'AWS Certified AI Practitioner', by: 'Amazon Web Services, exam passed', when: 'Dec 2026' },
  { name: 'AI Capabilities and Limitations', by: 'Anthropic', when: 'May 2026', href: 'https://verify.skilljar.com/c/gkxdx9769nu5' },
  { name: 'AWS Certified Developer, Associate', by: 'Amazon Web Services', when: '2025' },
  { name: 'PG Diploma in Advanced Computing', by: 'Sunbeam Infotech, C-DAC', when: 'Feb 2024' },
  { name: 'B.Tech in Textile Engineering', by: "DKTE's Textile and Engineering Institute", when: '2022' },
];

const About = () => (
  <section className="pf-section" id="about" aria-labelledby="about-h">
    <div className="wrap about">
      <figure className="about__photo">
        <img src="/akhilesh-2.jpg" alt="Akhilesh Varute smiling, in glasses and a white T-shirt, by the sea at sunset" width={640} height={640} loading="lazy" />
      </figure>
      <div className="about__body">
        <p className="mono-label">About</p>
        <h2 id="about-h" className="about__statement">
          I build backends around LLMs. Most of my time goes into the parts that keep working when nobody watches.
        </h2>

        <dl className="about__list">
          <div>
            <dt className="mono-label">Now</dt>
            <dd>
              <p className="about__item">Software developer at Expert Cloud Consulting</p>
              <p className="about__sub">ASCP GPUonCLOUD Pvt Ltd, Pune, since June 2024. I built AI Cloud Insights there as its only engineer, then onboarded and led three more developers.</p>
            </dd>
          </div>
          <div>
            <dt className="mono-label">Tools</dt>
            <dd>
              <ul className="about__tools" aria-label="The 8 tools I use most">
                {tools.map((t) => (
                  <li key={t.id}>
                    <span className="ic-tile ic-tile--40"><img className="ic" data-icon={t.id} src={`/assets/icons/${t.id}.svg`} alt="" /></span>
                    {t.name}
                  </li>
                ))}
              </ul>
              <p className="about__sub">Also EventBridge, API Gateway, ECS Fargate, CloudFormation, DynamoDB, Zod, Pydantic, LangChain, Claude Code, MongoDB, MySQL, Redis, Next.js and Git.</p>
            </dd>
          </div>
          <div>
            <dt className="mono-label">Learning</dt>
            <dd>
              <ul className="about__creds">
                {credentials.map((c) => (
                  <li key={c.name}>
                    <span className="about__item">{c.name}</span>
                    <span className="mono-label">{c.when}</span>
                    <span className="about__sub">
                      {c.by}
                      {c.href && (
                        <>
                          {', '}
                          <a className="link" href={c.href} target="_blank" rel="noopener noreferrer">verify</a>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
);

export default About;
