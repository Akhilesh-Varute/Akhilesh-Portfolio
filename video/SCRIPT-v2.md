# EcoScheduler explainer, v2: script and beat plan

Target: about 40 s, 1920×1080, **60 fps**, motion blur on fast moves, a real music bed (about 110–120 BPM),
a voiceover, and a sound on every action. Every claim comes from the EcoScheduler README.

Timing assumes a calm read of about 2.5 words a second; the real recording sets the final cut.

| # | Voiceover | Time | Picture | Transition out | Sound |
|---|---|---|---|---|---|
| 1 | "Your dev servers don't sleep." | 0.0–2.2 | Black-to-light open; a single server card wakes up, its status light blinking. | The card's light becomes the "2:00 AM" clock's colon. | soft riser, music in |
| 2 | "At two in the morning, they're still running, and still on the bill." | 2.2–6.4 | Camera pulls back from the clock to a field of instance cards, every one "running", hour counters ticking. | One card's power icon fills the frame. | ticks on the counters, low hum |
| 3 | "EcoScheduler turns them off when nobody needs them." | 6.4–9.6 | The power icon is pressed (match cut): the cards go dark in a wave; the icon becomes the EcoScheduler mark and the name types out beside it. | The mark flies up into the app's header. | press, power-down sweep, logo pop |
| 4 | "Pick the days and the hours, and it writes the EventBridge rules for you." | 9.6–14.0 | The app window in 3D; a cursor picks Mon to Fri, types 08:00 and 19:00; the two cron rules write themselves. | Camera dives into the Fri chip. | clicks per chip, key taps, a soft chime on the rules |
| 5 | "Weekdays, eight to seven: that's a hundred and thirteen hours off, every week." | 14.0–18.6 | Out of the chip: the week as 168 hour-cells; the off hours fill in a wave; the counter rolls to 113. | The counter's digits scatter into dots that become the diagram's pulse. | counter ticks, whoosh |
| 6 | "Each run assumes a role in your AWS account, so there are no stored keys." | 18.6–23.2 | Continuous camera move along the architecture: EventBridge, Lambda, STS AssumeRole, three accounts; the pulse carries; instances flip to stopped. | Pull back until the diagram is a card. | pulse swish, a switch per stopped instance |
| 7 | "Try any schedule as a dry run first. Every stop and start is logged." | 23.2–27.6 | The dry-run toggle flips; "would stop 6, touched 0"; audit rows slide in with timestamps. | The last log row's "ok" becomes a check mark that fills the frame. | toggle, row pops |
| 8 | "And roles keep admins, developers and finance in their own lane." | 27.6–31.0 | Three role cards; developer and finance cards dim the resources they can't see. | Cards fold away. | soft clicks |
| 9 | "EcoScheduler. Open source, on GitHub." | 31.0–35.5 | End card: mark, name, `github.com/Akhilesh-Varute/EcoScheduler`, "Built by Akhilesh Varute". | Music resolves. | final hit, tail |

Words: about 95. Instance and account names on screen are example labels.

## Production notes
- **Edit to the music:** every scene change lands on a beat; small actions on half-beats.
- **No crossfades:** each scene hands its last object to the next (match cuts and camera moves).
- **Motion:** 60 fps, springs with a little overshoot, motion blur on anything fast, slow parallax on the background.
- **Mix:** music ducked about 10 dB under the voice; effects sit under the voice too.
