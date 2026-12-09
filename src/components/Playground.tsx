import { useMemo, useState } from 'react';
import { z } from 'zod';

/**
 * A working check, not a picture of one: the visitor writes the model's tool call and Zod validates it
 * in the browser against the refund tool's schema, the way Agentic-Gate does before a tool runs.
 */

const refund = z
  .object({
    order_id: z.string().regex(/^ord_\d+$/, 'must look like ord_48213'),
    amount: z.number().positive('must be above 0').max(1000, 'must be 1000 or less'),
    currency: z.enum(['INR', 'USD']),
    reason: z.string().min(3, 'needs a reason of 3 letters or more'),
  })
  .strict();

// the schema as shown; each bracket is its own node, because the kit's guard outlines any text node
// holding a [bracketed] pair as a leftover placeholder
const B = ({ c }: { c: string }) => <span>{c}</span>;
const Schema = () => (
  <>
    {'const refund = z.object({\n'}
    {'  order_id: z.string().regex(/^ord_\\d+$/),\n'}
    {'  amount:   z.number().positive().max(1000),\n'}
    {'  currency: z.enum('}<B c="[" />{'"INR", "USD"'}<B c="]" />{'),\n'}
    {'  reason:   z.string().min(3),\n'}
    {'}).strict();'}
  </>
);

const call = (args: Record<string, unknown>) => JSON.stringify({ tool: 'refund', arguments: args }, null, 2);
const good = { order_id: 'ord_48213', amount: 500, currency: 'INR', reason: 'damaged in transit' };

const presets = [
  { label: 'A valid call', text: call(good) },
  { label: 'A negative amount', text: call({ ...good, amount: -500 }) },
  { label: 'A number as text', text: call({ ...good, amount: '500' }) },
  { label: 'A missing field', text: call({ amount: 500, currency: 'INR', reason: 'late' }) },
  { label: 'A made-up field', text: call({ ...good, skip_review: true }) },
];

type Verdict = { ok: boolean; title: string; issues: { at: string; msg: string }[] };

const check = (text: string): Verdict => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    return { ok: false, title: 'Blocked: the call is not valid JSON', issues: [{ at: 'json', msg: (e as Error).message }] };
  }
  const c = parsed as { tool?: unknown; arguments?: unknown };
  if (!c || typeof c !== 'object') return { ok: false, title: 'Blocked: a call is an object', issues: [] };
  if (c.tool !== 'refund') {
    return { ok: false, title: 'Blocked: no such tool', issues: [{ at: 'tool', msg: `"${String(c.tool)}" is not a tool this agent has; only "refund"` }] };
  }
  const r = refund.safeParse(c.arguments);
  if (r.success) return { ok: true, title: 'Allowed: refund() ran', issues: [] };
  return {
    ok: false,
    title: 'Blocked: refund() never ran',
    issues: r.error.issues.map((i) => ({ at: i.path.join('.') || 'arguments', msg: i.message })),
  };
};

const Playground = () => {
  const [text, setText] = useState(presets[1].text);
  const verdict = useMemo(() => check(text), [text]);

  return (
    <section className="pf-section" id="playground" aria-labelledby="pg-h">
      <div className="wrap pg">
        <div className="pg__intro">
          <p className="mono-label">Playground</p>
          <h2 id="pg-h">Try to get a bad call past the gate</h2>
          <p>
            An agent wants to refund an order. Edit its tool call on the right. Zod checks it in your browser against
            the tool’s schema, the same check Agentic-Gate runs before a tool is allowed to run.
          </p>
          <pre className="pg__schema" aria-label="The refund tool's Zod schema"><code><Schema /></code></pre>
          <p className="pg__links">
            <a className="link" href="/work/agentic-gate">How Agentic-Gate works</a>
            <a className="link" href="https://www.npmjs.com/package/agentic-gate" target="_blank" rel="noopener noreferrer">npm</a>
            <a className="link" href="https://pypi.org/project/agentic-gate/" target="_blank" rel="noopener noreferrer">PyPI</a>
          </p>
        </div>

        <div className={`pg__app ${verdict.ok ? 'is-ok' : 'is-bad'}`}>
          <div className="pg__presets" role="group" aria-label="Example calls">
            {presets.map((p) => (
              <button key={p.label} type="button" className={`pg__chip${text === p.text ? ' is-on' : ''}`} aria-pressed={text === p.text} onClick={() => setText(p.text)}>
                {p.label}
              </button>
            ))}
          </div>
          <label className="mono-label" htmlFor="pg-call">The model’s tool call</label>
          <textarea
            id="pg-call"
            className="pg__editor"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={10}
          />
          <div className="pg__flow" aria-hidden="true">
            <span className="pg__node">call</span>
            <span className="pg__wire"><i></i></span>
            <span className="pg__gate"></span>
            <span className="pg__wire pg__wire--after"><i></i></span>
            <span className="pg__node">refund()</span>
          </div>
          <div className="pg__result" role="status" aria-live="polite">
            <p className="pg__title">{verdict.title}</p>
            {verdict.issues.length > 0 && (
              <ul className="pg__issues">
                {verdict.issues.map((i) => (
                  <li key={i.at + i.msg}><code>{i.at}</code> {i.msg}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Playground;
