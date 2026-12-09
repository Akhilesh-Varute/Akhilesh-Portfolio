const Tick = () => (
  <svg className="ui-term__tick" viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.4 2.8 2.8 6.2-6.4" /></svg>
);
const Cross = () => (
  <svg className="ui-term__tick gate-x" viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>
);

const calls = [
  { call: 'get_order(id=48213)', ok: true },
  { call: 'search_docs("refunds")', ok: true },
  { call: 'refund(amount=-500)', ok: false },
  { call: 'send_reply(ticket=7741)', ok: true },
];

/** The kit's terminal-run fragment, rewritten as an agent run through Agentic-Gate (system.js starts its loop). */
const GateTerminal = () => (
  <div className="ui ui-panel ui-term" data-ui="terminal-run" aria-hidden="true">
    <div className="ui-term__head">
      <span className="ui-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span className="ui-term__title">support-agent</span>
      <span className="ui-meta">agentic-gate</span>
    </div>
    <div className="ui-term__screen" data-term-screen>
      <div className="ui-term__track" data-term-track>
        <div className="ui-term__ln ui-term__cmd">
          <span className="ui-term__cwd">~/<span className="ui-term__up">bots/</span>support</span>
          <span className="ui-term__sig">$</span>
          <span className="ui-term__typed" data-term-cmd>python agent.py</span>
        </div>
        <div className="ui-term__ln ui-term__meter" data-term-out data-term-meter>
          <span className="ui-term__bar" style={{ ['--p' as string]: 1 }}><i></i></span>
          <span className="ui-term__count" data-term-count>4 of 4 tool calls</span>
        </div>
        {calls.map((c) => (
          <div className={`ui-term__ln ui-term__log${c.ok ? '' : ' gate-block'}`} data-term-out data-term-step key={c.call}>
            {c.ok ? <Tick /> : <Cross />}
            <span className="ui-term__path">{c.call}</span>
            <span className="ui-term__n">{c.ok ? 'allowed' : 'blocked'}</span>
          </div>
        ))}
        <div className="ui-term__ln ui-term__gap" data-term-out aria-hidden="true"></div>
        <div className="ui-term__ln ui-term__sum" data-term-out>
          <span className="ui-term__key">Blocked</span><span className="ui-term__val">1 call</span><span className="ui-term__dim">(amount below 0)</span>
        </div>
        <div className="ui-term__ln ui-term__done" data-term-out data-term-done>
          <span className="ui-term__ok"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4.5 8.3 2.4 2.4 4.6-5" /></svg></span>
          <b>Done</b><span className="ui-term__dim">no bad call reached a tool</span>
        </div>
        <div className="ui-term__ln ui-term__cmd" data-term-next>
          <span className="ui-term__cwd">~/<span className="ui-term__up">bots/</span>support</span>
          <span className="ui-term__sig">$</span>
          <span className="ui-term__typed"></span>
          <i className="ui-term__caret" aria-hidden="true"></i>
        </div>
      </div>
    </div>
  </div>
);

export default GateTerminal;
