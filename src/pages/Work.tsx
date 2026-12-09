import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import GateTerminal from '@/components/GateTerminal';
import NotFound from '@/pages/NotFound';
import { bySlug, projects, type Media } from '@/data/projects';

const ecoschedulerDiagram = JSON.stringify({
  layout: 'lanes',
  alt: 'An EventBridge schedule triggers a Lambda that assumes a role in each client AWS account, then stops or starts EC2, runs dry, and writes the audit log.',
  curve: 'curve',
  input: { label: 'On a timer', icon: 'aws-eventbridge' },
  core: { label: 'Lambda and STS', icon: 'aws-lambda' },
  lanes: [
    { label: 'Stop or start EC2', icon: 'aws-ec2' },
    { label: 'Dry run', icon: 'ui:eye' },
    { label: 'Audit log', icon: 'aws-dynamodb' },
  ],
});

const MediaBlock = ({ m }: { m: Media }) => {
  if (m.kind === 'image') {
    return (
      <figure className="case__media frame" style={{ ['--ratio' as string]: m.ratio }}>
        <img className="frame__img" src={m.src} alt={m.alt} loading="lazy" />
      </figure>
    );
  }
  if (m.kind === 'video') {
    return (
      <figure className="case__media case__media--video">
        <video src={m.src} poster={m.poster} controls playsInline preload="none" aria-label={m.alt} />
      </figure>
    );
  }
  if (m.kind === 'terminal') {
    return (
      <div className="case__media panel case__stage" role="img" aria-label={m.alt}>
        <div className="stage">
          <div className="at-rise fit" style={{ ['--fit-max' as string]: '560px' }}><GateTerminal /></div>
        </div>
      </div>
    );
  }
  return (
    <div className="case__media panel case__stage">
      <div className="dg" data-diagram>
        <script type="application/json" dangerouslySetInnerHTML={{ __html: ecoschedulerDiagram }} />
      </div>
    </div>
  );
};

const Work = () => {
  const { slug = '' } = useParams();
  const p = bySlug(slug);
  useEffect(() => {
    if (p) document.title = `${p.name}: a case study by Akhilesh Varute`;
  }, [p]);
  if (!p) return <NotFound />;

  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  const [lead, ...rest] = p.media;

  return (
    <>
      <Navigation />
      <main id="top" className="case">
        <header className="wrap case__head">
          <a className="link case__back" href="/#work">All work</a>
          <p className="mono-label">{String(i + 1).padStart(2, '0')} / {p.kind}</p>
          <h1>{p.name}</h1>
          <p className="case__line">{p.line}</p>
          <dl className="case__meta">
            <div><dt className="mono-label">Role</dt><dd>{p.role}</dd></div>
            <div><dt className="mono-label">Stack</dt><dd>{p.stack.join(', ')}</dd></div>
            <div>
              <dt className="mono-label">Links</dt>
              <dd className="case__links">
                {p.links.map((l) => (
                  <a key={l.href} className="link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
                ))}
              </dd>
            </div>
          </dl>
        </header>

        <div className="wrap">{lead && <MediaBlock m={lead} />}</div>

        <div className="wrap case__facts" role="group" aria-label="In numbers">
          {p.facts.map((f) => (
            <div key={f.label} className="case__fact">
              <p className="case__fact-n">{f.value}</p>
              <p>{f.label}</p>
            </div>
          ))}
        </div>

        <div className="wrap case__chapters">
          {p.chapters.map((c) => (
            <section key={c.label} className="case__chapter" aria-labelledby={`ch-${c.label}`}>
              <h2 id={`ch-${c.label}`} className="mono-label">{c.label}</h2>
              <div className="case__body">
                {c.body.map((b) => <p key={b}>{b}</p>)}
              </div>
            </section>
          ))}
        </div>

        {rest.length > 0 && (
          <div className="wrap case__more">
            {rest.map((m) => <MediaBlock key={m.alt} m={m} />)}
          </div>
        )}

        <nav className="wrap case__next" aria-label="Next project">
          <p className="mono-label">Next project</p>
          <a className="case__next-link" href={`/work/${next.slug}`}>
            {next.name}
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" /></svg>
          </a>
        </nav>
      </main>
      <Contact />
      <Footer />
    </>
  );
};

export default Work;
