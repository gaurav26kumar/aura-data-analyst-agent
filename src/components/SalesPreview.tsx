import { useState } from "react";
import { DEMO_PRODUCTS, DEMO_REGIONS, DEMO_TOTAL } from "../lib/landingDemo";
import { fetchSampleDataFile } from "../lib/sampleData";
import { prepareLaunch } from "../lib/workspaceLaunch";

const amount = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2 });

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
    <header>Sample sales <span>Oct – Dec 2025</span></header>
    <p>Total revenue</p>
    <strong>{amount.format(DEMO_TOTAL)}</strong>
    <div className="breakdown">{["region","product"].map(key =>
      <button key={key} aria-pressed={group === key} onClick={() => setGroup(key)}>{key === "product" ? "Products" : "Regions"}</button>)}</div>
    {rows.map(row => <div key={row.label} className="sales-row">
      <span>{row.label}</span><div><i style={{width: row.value / rows[0].value * 100 + "%"}}/></div>
      {amount.format(row.value)}
    </div>)}
    <button className="run-example" disabled={busy} onClick={launch}>{busy ? "Opening…" : "Try sample data →"}</button>
    {error && <p role="alert">Sample unavailable. Try again.</p>}
  </section>;
}
