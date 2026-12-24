import { validatePlan, type AnalysisPlan, type PlanFilter } from "./analysisPlan.ts";
import type { ParsedCsv } from "./csv";
import { resolveColumn, clarificationText, type ColumnResolution } from "./semanticSchema.ts";

export type LocalInterpretation = {kind:"plan";plan:AnalysisPlan;bindings:{term:string;column:string;method:"exact"|"normalized"}[]}|{kind:"clarify";message:string}|{kind:"unsupported"};
class Clarification extends Error { constructor(resolution:Extract<ColumnResolution,{kind:"clarify"}>){super(clarificationText(resolution));} }
/** Strict grammar. Recognized ambiguity is a local clarification, not an LLM guess. */
export function interpretLocalQuestion(question: string, data: ParsedCsv): LocalInterpretation {
  const q = question.trim().replace(/[?.]$/, "").trim();
  const bindings:Extract<LocalInterpretation,{kind:"plan"}>["bindings"]=[];
  const resolve = (raw:string) => {
    const result=resolveColumn(raw,data);
    if(result.kind==="clarify")throw new Clarification(result);
    if(result.kind==="unknown")throw Error("Unknown column");
    bindings.push({term:raw.trim(),column:result.column.name,method:result.method});
    return result.column;
  };
  try {
    let body = q.replace(/^(?:what is the |what's the |show me the |calculate the |give me the |find the )/i, "");
    // Only translate phrasing when the dataset supplies the requested fields.
    if (/^how many units were sold$/i.test(body) && resolveColumn("units sold", data).kind === "resolved") {
      body = "total units sold";
    }
    const ranking = body.match(/^which (.+?) (?:generated|had) the highest (.+)$/i);
    if (ranking && resolveColumn(ranking[1], data).kind === "resolved" &&
        resolveColumn(ranking[2], data).kind === "resolved") {
      body = `total ${ranking[2]} by ${ranking[1]} highest to lowest, top 1`;
    }
    if(!/^(?:how many (?:rows|records)|(?:row|record) count|count (?:rows|records|of|distinct)|number of (?:rows|records|distinct|non-missing)|total|sum|average|mean|minimum|min|maximum|max)\b/i.test(body))return {kind:"unsupported"};
    let sort: AnalysisPlan["sort"] = "desc", limit = 5000;
    const tail = body.match(/,?\s+(highest to lowest|lowest to highest)(?:,?\s+top (\d+))?$/i);
    if (tail) { sort = tail[1].toLowerCase()==="lowest to highest"?"asc":"desc"; if(tail[2]) limit=Number(tail[2]); body=body.slice(0,tail.index).trim(); }
    const filters: PlanFilter[] = [];
    // One explicit filter; literals must be quoted for text, or numeric. No heuristic value guessing.
    const where = body.match(/\s+where\s+(.+)$/i);
    if (where) {
      const clause=where[1];
      const nil=clause.match(/^(.+?)\s+is\s+(not\s+)?(?:null|missing)$/i);
      if(nil) filters.push({column:resolve(nil[1]).name,op:nil[2]?"not_null":"is_null"});
      else {
        const m=clause.match(/^(.+?)\s*(>=|<=|!=|=|>|<)\s*("(?:[^"]|"")*"|'(?:[^']|'')*'|[+-]?(?:\d+(?:\.\d*)?|\.\d+))$/);
        if(!m)return {kind:"unsupported"};
        const col=resolve(m[1]), raw=m[3], quoted=/^["']/.test(raw);
        const value=quoted?raw.slice(1,-1).split(raw[0]+raw[0]).join(raw[0]):Number(raw);
        const ops:Record<string,PlanFilter["op"]>={"=":"eq","!=":"ne",">":"gt",">=":"gte","<":"lt","<=":"lte"};
        filters.push({column:col.name,op:ops[m[2]],value});
      }
      body=body.slice(0,where.index).trim();
    }
    let groupBy:string[]=[];
    const group=body.match(/\s+(?:grouped by|by)\s+(.+)$/i);
    if(group){groupBy=group[1].split(/\s*,\s*/).map(x=>resolve(x).name);body=body.slice(0,group.index).trim();}
    let operation:AnalysisPlan["operation"], column:string|undefined;
    if(/^(?:how many (?:rows|records)(?: are there(?: in the dataset)?)?|(?:row|record) count|count (?:rows|records)|number of (?:rows|records))$/i.test(body)) operation="count_rows";
    else {
      const m=body.match(/^(total|sum(?: of)?|average|mean|minimum|min|maximum|max|count of|count distinct|number of distinct|number of non-missing)\s+(.+)$/i);
      if(!m)return {kind:"unsupported"};
      const k=m[1].toLowerCase();
      operation=k==="total"||k.startsWith("sum")?"sum":k==="average"||k==="mean"?"avg":k==="minimum"||k==="min"?"min":k==="maximum"||k==="max"?"max":k==="count distinct"||k==="number of distinct"?"count_distinct":"count";
      const metric = m[2];
      const scoped = metric.match(/^(.+?)\s+(?:of|for|in)\s+(.+)$/i);
      // Prefer a full field name. Only infer equality for one distinct stored
      // value in one text column, preserving its original spelling for SQL.
      if (scoped && !filters.length && !groupBy.length && resolveColumn(metric, data).kind === "unknown") {
        const [, field, term] = scoped;
        column = resolve(field).name;
        const key = term.toLowerCase();
        let match: PlanFilter | undefined;
        for (const col of data.columns) {
          if (col.type !== "string") continue;
          for (const row of data.rows) {
            const value = row[col.name];
            if (value?.toLowerCase() !== key) continue;
            if (match && (match.column !== col.name || match.value !== value)) {
              return {kind:"clarify", message:`“${term}” has multiple matches. Specify the field and exact spelling, for example: ${m[1]} ${field} where ${match.column} = '${String(match.value).replaceAll("'", "''")}'.`};
            }
            match ??= {column:col.name, op:"eq", value};
          }
        }
        if (!match) return {kind:"clarify",message:`I couldn't find “${term}” as a complete text value. Check the spelling in Explore data or specify a column with a where condition.`};
        filters.push(match);
      } else {
        column=resolve(metric).name;
      }
    }
    if(!groupBy.length && tail)return {kind:"unsupported"};
    return {kind:"plan",plan:validatePlan({version:1,operation,...(column?{column}:{}),groupBy,filters,sort,limit},data),bindings};
  } catch (e) { return e instanceof Clarification?{kind:"clarify",message:e.message}:{kind:"unsupported"}; }
}

export function planLocally(question:string,data:ParsedCsv):AnalysisPlan|null {const outcome=interpretLocalQuestion(question,data);return outcome.kind==="plan"?outcome.plan:null;}
