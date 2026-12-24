import { useState } from "react";
import { DEMO_WEEKS, DEMO_PRODUCTS, DEMO_REGIONS, DEMO_TOTAL } from "../lib/landingDemo";
import { fetchSampleDataFile } from "../lib/sampleData";
import { prepareLaunch } from "../lib/workspaceLaunch";

const amount = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2 });

const peak = Math.max(...DEMO_WEEKS.map(week => week.value));
const weeklyLine = DEMO_WEEKS.map(({value}, index) => {
  const x = index * 520 / (DEMO_WEEKS.length - 1);
  return (index ? "L" : "M") + x + " " + (100 - value / peak * 94);
}).join(" ");

export function SalesPreview({ open }: { open: () => void }) {
  const [group, setGroup] = useState("region");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const rows = group === "region" ? DEMO_REGIONS : DEMO_PRODUCTS;
  async function launch() {
    setBusy(true);
    try {
      const file = await fetchSampleDataFile();
      prepareLaunch({ file, sample: true, question: "Total revenue by " + group + ", highest to lowest" });
      open();
    } catch {
      setBusy(false);
      setError(true);
    }
  }
  return <section className="sales-preview" aria-label="Sample sales breakdown">
    <header><div><span className="sample-dot"/> Sales overview <small>Sample dataset</small></div>
      <button className="run-example" disabled={busy} onClick={launch}>{busy ? "Opening…" : "Try sample data →"}</button>
    </header>
    <div className="sales-body">
    <div className="weekly">
    <p>Total revenue</p>
    <strong>{amount.format(DEMO_TOTAL)}</strong>
    <svg viewBox="0 0 520 100" role="img" aria-label="Weekly revenue from October through December 2025" preserveAspectRatio="none">
      <defs><linearGradient id="revenueFill" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".24"/><stop offset="1" stopColor="currentColor" stopOpacity=".01"/></linearGradient></defs>
      <path d="M0 25H520M0 50H520M0 75H520" stroke="currentColor" strokeOpacity=".16" strokeDasharray="3 4"/>
      <path d={weeklyLine + " L520 100 H0 Z"} fill="url(#revenueFill)"/>
      <path d={weeklyLine} stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinejoin="round"/>
    </svg>
    <div className="months"><span>Oct 2025</span><span>Weekly · partial first and last weeks</span><span>Dec</span></div>
    </div>
    <div className="distribution">
    <div className="breakdown">{["region","product"].map(key =>
      <button key={key} aria-pressed={group === key} onClick={() => setGroup(key)}>{key === "product" ? "Products" : "Regions"}</button>)}</div>
    {rows.map(row => <div key={row.label} className="sales-row">
      <span>{row.label}</span><div><i style={{width: row.value / rows[0].value * 100 + "%"}}/></div>
      {amount.format(row.value)}
    </div>)}
  </div></div>
    {error && <p role="alert">Sample unavailable. Try again.</p>}
  </section>;
}
