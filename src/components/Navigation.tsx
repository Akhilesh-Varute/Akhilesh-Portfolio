export const EMAIL = 'akhileshvarute23@gmail.com';

const links = [
  { label: 'Work', href: '/#work' },
  { label: 'Playground', href: '/#playground' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
];

/** The bar: the name and an index of the page. No sales button: contact is a section of its own. */
const Navigation = () => (
  <header className="nav nav--quiet">
    <div className="wrap nav__bar">
      <a className="skip-link" href="#top">Skip to content</a>
      <a className="nav__logo" href="/#top">
        <span className="mark" data-mark="stack" aria-hidden="true"></span>Akhilesh Varute
      </a>
      <nav className="nav__links" aria-label="Main">
        {links.map((l) => (
          <div className="nav__item" key={l.href}><a className="nav__link" href={l.href}>{l.label}</a></div>
        ))}
      </nav>
      <div className="nav__actions">
        <a className="nav__link" href="/Akhilesh_Varute_Resume.pdf?v=20261221" target="_blank" rel="noopener noreferrer">Résumé (PDF)</a>
      </div>
      <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  </header>
);

export default Navigation;
