import { useState } from 'react';
import { EMAIL } from '@/components/Navigation';

const elsewhere = [
  { label: 'LinkedIn', href: 'https://linkedin.com/in/akhileshvarute' },
  { label: 'GitHub', href: 'https://github.com/Akhilesh-Varute' },
  { label: 'Résumé (PDF)', href: '/Akhilesh_Varute_Resume.pdf?v=20261221' },
];

const Contact = () => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section className="pf-section contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap">
        <p className="mono-label">Contact</p>
        <h2 id="contact-h" className="contact__ask">Hiring an AI engineer, in Pune or remote? I reply within a day.</h2>
        <a className="contact__mail" href={`mailto:${EMAIL}`}>{EMAIL.split('@')[0]}<wbr />@{EMAIL.split('@')[1]}</a>
        <p className="contact__row">
          <button type="button" className="link" onClick={copy} aria-live="polite">{copied ? 'Address copied' : 'Copy the address'}</button>
          {elsewhere.map((l) => (
            <a key={l.href} className="link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </p>
      </div>
    </section>
  );
};

export default Contact;
