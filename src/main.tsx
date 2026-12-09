import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App.tsx";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
flushSync(() => root.render(<App />));

// The taste kit's scripts read the finished DOM, so they load once React has rendered it.
for (const src of ["/assets/system.js", "/assets/motion/motion.js", "/assets/layout/layout.js", "/assets/diagrams/mount.js"]) {
  const s = document.createElement("script");
  s.type = "module";
  s.src = src;
  document.body.appendChild(s);
}
