import { useRef, useState } from 'react';
import { z } from 'zod';
import { AgenticGate, type GateFailureReason, type GateResult } from 'agentic-gate';

/**
 * The real thing, not a picture of it: the agentic-gate package from npm runs in the browser. The visitor
 * writes the model's tool call and sends it through the gate, which checks it against the refund tool's
 * Zod schema, then checks the order exists, and only then runs refund(). A failure comes back as the text
 * the model would read; three in a row open the circuit breaker.
 */

const ORDERS = new Set(['ord_48213', 'ord_51007', 'ord_60420']);
const MAX_FAILURES = 3;

const schema = z
  .object({
    order_id: z.string().regex(/^ord_\d+$/, 'must look like ord_48213'),
    amount: z.number().positive('must be above 0').max(1000, 'must be 1000 or less'),
    currency: z.enum(['INR', 'USD']),
    reason: z.string().min(3, 'needs a reason of 3 letters or more'),
  })
  .strict();

// the code as shown; each bracket is its own node, because the kit's guard outlines any text node
// holding a [bracketed] pair as a leftover placeholder
const B = ({ c }: { c: string }) => <span>{c}</span>;
const Code = () => (
  <>
    {'const gate = new AgenticGate({ maxConsecutiveFailures: 3 });\n\n'}
    {'gate.registerTool({\n'}
    {'  name: "refund",\n'}
    {'  schema: z.object({\n'}
    {'    order_id: z.string().regex(/^ord_\\d+$/),\n'}
    {'    amount:   z.number().positive().max(1000),\n'}
    {'    currency: z.enum('}<B c="[" />{'"INR", "USD"'}<B c="]" />{'),\n'}
    {'    reason:   z.string().min(3),\n'}
    {'  }).strict(),\n'}
    {'  validate: async ({ order_id }) => {\n'}
    {'    if (!orders.has(order_id))\n'}
    {'      throw new Error(`order ${order_id} does not exist`);\n'}
    {'  },\n'}
    {'  execute: async (args) => refund(args),\n'}
    {'});'}
  </>
);

const call = (args: Record<string, unknown>, tool = 'refund') => JSON.stringify({ tool, arguments: args }, null, 2);
const good = { order_id: 'ord_48213', amount: 500, currency: 'INR', reason: 'damaged in transit' };

const presets = [
  { label: 'A valid call', text: call(good) },
  { label: 'A negative amount', text: call({ ...good, amount: -500 }) },
  { label: 'A number as text', text: call({ ...good, amount: '500' }) },
  { label: 'A missing field', text: call({ amount: 500, currency: 'INR', reason: 'late' }) },
  { label: 'A made-up field', text: call({ ...good, skip_review: true }) },
  { label: 'An order that does not exist', text: call({ ...good, order_id: 'ord_99999' }) },
  { label: 'A cut-off call', text: call(good).slice(0, 70) },
  { label: 'A tool it does not have', text: call({ order_id: 'ord_48213' }, 'delete_order') },
];

const TITLES: Record<GateFailureReason, string> = {
  validation: 'Blocked by the schema: refund() never ran',
  'async-validation': 'Blocked by the order check: refund() never ran',
  'validation-unavailable': 'Blocked: the order check timed out',
  parse: 'Blocked: the arguments are not valid JSON',
  unregistered: 'Blocked: the agent has no such tool',
  execution: 'refund() failed while running',
  'circuit-open': 'Circuit open: the gate now refuses every refund call',
};

type Verdict = { result: GateResult; reason?: GateFailureReason; failures: number };

const makeGate = (onFail: (reason: GateFailureReason, failures: number) => void) => {
  const gate = new AgenticGate({
    maxConsecutiveFailures: MAX_FAILURES,
    onGateFailure: (e) => onFail(e.reason, e.consecutiveFailures),
  });
  gate.registerTool({
    name: 'refund',
    schema,
    validate: async ({ order_id }) => {
      if (!ORDERS.has(order_id)) throw new Error(`order ${order_id} does not exist`);
    },
    execute: async (args) => ({ status: 'refunded', order_id: args.order_id, amount: args.amount, currency: args.currency }),
  });
  return gate;
};

const Playground = () => {
  const [text, setText] = useState(presets[1].text);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);
  const failRef = useRef<{ reason?: GateFailureReason; failures: number }>({ failures: 0 });
  const gateRef = useRef<AgenticGate | null>(null);
  if (!gateRef.current) {
    gateRef.current = makeGate((reason, failures) => {
      failRef.current = { reason, failures };
    });
  }

  const send = async (body: string) => {
    const gate = gateRef.current!;
    setBusy(true);
    failRef.current = { failures: 0 };
    let tool = 'refund';
    let args: unknown = body; // not valid JSON: the gate gets the raw text and rejects it as a parse failure
    try {
      const parsed = JSON.parse(body) as { tool?: unknown; arguments?: unknown };
      tool = String(parsed.tool);
      args = parsed.arguments;
    } catch {
      /* keep the raw text */
    }
    const result = await gate.interceptAndExecute(tool, args);
    setVerdict({ result, reason: result.success ? undefined : failRef.current.reason, failures: result.success ? 0 : failRef.current.failures });
    setBusy(false);
  };

  const reset = () => {
    gateRef.current?.resetCircuit('refund');
    setVerdict(null);
  };

  const state = !verdict ? 'is-idle' : verdict.result.success ? 'is-ok' : verdict.reason === 'circuit-open' ? 'is-open' : 'is-bad';
  const counted = verdict && !verdict.result.success && verdict.reason !== 'unregistered';

  return (
    <section className="pf-section" id="playground" aria-labelledby="pg-h">
      <div className="wrap pg">
        <div className="pg__intro">
          <p className="mono-label">Playground</p>
          <h2 id="pg-h">Try to get a bad call past the gate</h2>
          <p>
            An agent wants to refund an order. Edit its tool call and send it through the real agentic-gate package
            from npm, running in your browser. A bad call never reaches refund(): the model gets back an error it can
            read and fix, and three failures in a row open the circuit.
          </p>
          <pre className="pg__schema" aria-label="The gate and the refund tool, as registered in this playground"><code><Code /></code></pre>
          <p className="pg__links">
            <a className="link" href="/work/agentic-gate">How Agentic-Gate works</a>
            <a className="link" href="https://www.npmjs.com/package/agentic-gate" target="_blank" rel="noopener noreferrer">npm</a>
            <a className="link" href="https://pypi.org/project/agentic-gate/" target="_blank" rel="noopener noreferrer">PyPI</a>
          </p>
        </div>

        <div className={`pg__app ${state}`}>
          <div className="pg__presets" role="group" aria-label="Example calls; each one is sent at once">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                className={`pg__chip${text === p.text ? ' is-on' : ''}`}
                aria-pressed={text === p.text}
                onClick={() => {
                  setText(p.text);
                  void send(p.text);
                }}
              >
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
          <div className="pg__actions">
            <button type="button" className="btn btn--primary pg__send" onClick={() => void send(text)} disabled={busy}>
              Send it through the gate
            </button>
            {verdict?.reason === 'circuit-open' && (
              <button type="button" className="link" onClick={reset}>Reset the circuit</button>
            )}
          </div>
          <div className="pg__flow" aria-hidden="true">
            <span className="pg__node">call</span>
            <span className="pg__wire"><i></i></span>
            <span className="pg__gate"></span>
            <span className="pg__wire pg__wire--after"><i></i></span>
            <span className="pg__node">refund()</span>
          </div>
          <div className="pg__result" role="status" aria-live="polite">
            {!verdict && <p className="pg__title">Pick an example or edit the call, then send it.</p>}
            {verdict?.result.success && (
              <>
                <p className="pg__title">Allowed: refund() ran</p>
                <p className="mono-label">What the tool returned</p>
                <pre className="pg__out">{JSON.stringify(verdict.result.data, null, 2)}</pre>
              </>
            )}
            {verdict && !verdict.result.success && (
              <>
                <p className="pg__title">{verdict.reason ? TITLES[verdict.reason] : 'Blocked'}</p>
                <p className="mono-label">What the model gets back</p>
                <pre className="pg__out">{verdict.result.error}</pre>
                {counted && verdict.reason !== 'circuit-open' && (
                  <p className="pg__count">
                    {verdict.failures} failure{verdict.failures === 1 ? '' : 's'} in a row.{' '}
                    {verdict.failures >= MAX_FAILURES
                      ? 'The circuit is open now: the next refund call is refused without being checked.'
                      : `${MAX_FAILURES - verdict.failures} more and the circuit opens.`}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Playground;
