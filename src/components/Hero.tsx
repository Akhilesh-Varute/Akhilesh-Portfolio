import { EMAIL } from '@/components/Navigation';
import GateField, { GatePause } from '@/components/GateField';

const Hero = () => (
  <section className="hero hero--photo hero--gate" id="hero" data-enter data-calm="left" data-box="none" data-tone="dark" aria-labelledby="hero-h">
    <GateField label="Streams of light on a dark ground, each a tool call from an AI agent, run toward a thin gate. Checked calls pass through and turn green; a bad one stops at the gate, turns red and breaks apart." />
    <div className="wrap">
      <div className="hero-text">
        <div className="hero__text">
          <p className="mono-label hero__who">
            <img src="/akhilesh-2.jpg" alt="" width={28} height={28} />
            Akhilesh Varute, Pune
          </p>
          <h1 id="hero-h">AI engineer</h1>
          <p className="hero__lead">
            I build LLM features and the AWS backends that run them in production. I took AI Cloud Insights from its
            first commit to a public launch, and wrote Agentic-Gate to check every tool call an agent makes.
          </p>
          <p className="hero__links">
            <a className="link" href="#work">Selected work</a>
            <a className="link" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </div>
        <GatePause />
      </div>
    </div>
  </section>
);

export default Hero;
