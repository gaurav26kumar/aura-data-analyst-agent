import { AuraField } from "./AuraField";
import { useState } from "react";
import { SalesPreview } from "./SalesPreview";
import { AdvancedShowcase } from "./AdvancedShowcase";
import { AgentPrompt } from "./AgentPrompt";

import { FeatureHighlights } from "./FeatureHighlights";
import { ArchitectureVisual } from "./ArchitectureVisual";
import { TechStackBadges } from "./TechStackBadges";
import { TerminalDemo } from "./TerminalDemo";
import { Reveal } from "./Reveal";
import { WorkspaceIcon } from "./WorkspaceIcon";

interface LandingProps { onTryDemo: () => void; }

export function Landing({ onTryDemo }: LandingProps) {
  const [view, setView] = useState(0);
  return (
    <main className="landing-main">
      <section className="launch-grid">
        <AuraField/>
        <div>
          <h1 aria-label="Ask your data. See the proof.">Ask your data. <br/><em className="hero-headline-phrase is-active">{["See the proof.", "Find the signal.", "Find answers."][view]}</em></h1>
          <p>Explore a spreadsheet in plain English. Check the numbers behind each chart and share your findings.</p>
          <AgentPrompt open={onTryDemo}/>
        </div>
        <SalesPreview open={onTryDemo}/>
      </section>
      <AdvancedShowcase open={onTryDemo}/>
      <section id="demo" aria-label="Interactive example"><TerminalDemo onViewChange={setView}/></section>
      <section id="features" className="landing-section">
        <Reveal><div className="landing-section-heading"><h2>Look inside <span>the analysis.</span></h2></div></Reveal>
        <FeatureHighlights/>
      </section>
      <section id="architecture" className="landing-section">
        <Reveal><div className="landing-section-heading"><h2>From a question to <span>a real answer.</span></h2></div></Reveal>
        <Reveal><ArchitectureVisual/></Reveal>
      </section>
      <section className="aura-faq" aria-label="Frequently asked questions">
        <h2>Before you upload</h2>
        <details><summary>Which files can I use?</summary>
          <p>Use CSV, Excel or a JSON array of flat records up to 25 MB. For a workbook with several sheets, choose one at import.</p></details>
        <details><summary>What leaves my browser?</summary>
          <p>Files stay on your device. AI requests can include questions, recent questions, column names, types and retry code. Sharing samples and results requires opting in. Signed-in users can separately save questions, code and summaries.</p></details>
        <details><summary>How does Aura check a result?</summary>
          <p>For supported plans, Aura calculates the answer twice using independent methods. Open View calculation to check the filters and grouping against your intent.</p></details>
        <details><summary>How can I keep my work?</summary>
          <p>Export the conversation or save the dashboard as a PDF before refreshing or replacing your dataset. Pins last for this session.</p></details>
      </section>
      <section className="landing-tech"><Reveal><TechStackBadges/></Reveal></section>
      <Reveal><section className="landing-cta"><div className="landing-cta-glow" aria-hidden="true"/><div className="landing-cta-content"><img src="/favicon.svg" width="42" height="42" alt=""/><h2>What will you <span>ask first?</span></h2><p>Bring your own dataset or explore the included sales data.</p><button onClick={onTryDemo} className="landing-primary">Start analyzing <WorkspaceIcon name="arrow" width={19} height={19}/></button></div></section></Reveal>
    </main>
  );
}
