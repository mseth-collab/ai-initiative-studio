"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

type IdeaMode = "automate" | "assist" | "analyze" | "optimize";

type Idea = {
  id: string;
  title: string;
  functionName: string;
  fit: number;
  effort: number;
  aiRole: string;
  outcome: string;
  inputs: string[];
  nextSteps: string[];
  prompt: string;
};

const modeLabels: Record<IdeaMode, string> = {
  automate: "Automate",
  assist: "Assist",
  analyze: "Analyze",
  optimize: "Optimize",
};

const defaultFunctions = `request intake and triage
status reporting
approval routing
handoffs between teams
policy checks
weekly planning`;

const ideaTemplates = {
  automate: [
    {
      title: "Workflow Autopilot",
      aiRole: "Drafts, routes, and tracks repeatable work with human approval at the final decision point.",
      outcome: "Fewer manual updates and faster movement from request to resolved action.",
      steps: ["Map trigger events", "Define approval rules", "Pilot with a low-risk queue"],
    },
    {
      title: "Exception Resolver",
      aiRole: "Spots incomplete items, suggests corrections, and prepares the follow-up message.",
      outcome: "Less rework in queues that currently stall on missing context.",
      steps: ["Collect common exception types", "Write resolution playbooks", "Add review checkpoints"],
    },
  ],
  assist: [
    {
      title: "Department Copilot",
      aiRole: "Answers questions, drafts responses, and turns department knowledge into reusable guidance.",
      outcome: "A faster first draft for work that still needs department judgment.",
      steps: ["Gather source docs", "Define answer boundaries", "Create escalation paths"],
    },
    {
      title: "Meeting-to-Action Assistant",
      aiRole: "Converts notes, decisions, and commitments into owners, due dates, and next actions.",
      outcome: "Cleaner follow-through after planning, reviews, and cross-functional meetings.",
      steps: ["Standardize meeting notes", "Tag recurring decisions", "Review generated action lists"],
    },
  ],
  analyze: [
    {
      title: "Signal Monitor",
      aiRole: "Reviews operating data and flags patterns, risks, and unusual movement for the team.",
      outcome: "Earlier visibility into issues that are currently found by manual inspection.",
      steps: ["Pick leading indicators", "Set thresholds", "Compare AI flags with past outcomes"],
    },
    {
      title: "Decision Brief Generator",
      aiRole: "Summarizes options, tradeoffs, evidence, and open questions for recurring decisions.",
      outcome: "More consistent decisions with less time spent gathering background.",
      steps: ["List decision types", "Collect evidence sources", "Define decision criteria"],
    },
  ],
  optimize: [
    {
      title: "Process Simplifier",
      aiRole: "Reviews the current path, finds duplicate steps, and proposes a leaner version.",
      outcome: "A practical improvement roadmap for slow or unclear department functions.",
      steps: ["Capture current steps", "Find duplicated approvals", "Test one simplified path"],
    },
    {
      title: "Capacity Planner",
      aiRole: "Turns demand signals, effort estimates, and deadlines into a suggested work plan.",
      outcome: "Better matching between team capacity and the work the department accepts.",
      steps: ["Estimate demand volume", "Group similar work", "Review tradeoffs weekly"],
    },
  ],
} satisfies Record<
  IdeaMode,
  {
    title: string;
    aiRole: string;
    outcome: string;
    steps: string[];
  }[]
>;

function parseFunctions(rawFunctions: string) {
  const functions = rawFunctions
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  return functions.length > 0 ? functions : ["department intake", "reporting", "team handoffs"];
}

function toTitleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(" ");
}

function scoreIdea(functionName: string, index: number, complexity: string, mode: IdeaMode) {
  const lengthBonus = Math.min(10, Math.max(0, functionName.length - 12));
  const modeBonus = mode === "automate" || mode === "optimize" ? 6 : 3;
  const complexityPenalty = complexity === "high" ? 5 : complexity === "medium" ? 2 : 0;
  return Math.min(96, 74 + lengthBonus + modeBonus - complexityPenalty - index * 3);
}

function buildIdeas({
  department,
  rawFunctions,
  priorities,
  constraints,
  mode,
  complexity,
}: {
  department: string;
  rawFunctions: string;
  priorities: string;
  constraints: string;
  mode: IdeaMode;
  complexity: string;
}) {
  const functions = parseFunctions(rawFunctions);
  const templates = ideaTemplates[mode];
  const departmentName = department.trim() || "the department";
  const priorityText = priorities.trim() || "speed, quality, and fewer repeated manual steps";
  const guardrails = constraints.trim() || "keep humans in the loop for decisions, policy changes, and external communications";

  return functions.slice(0, 6).map((functionName, index) => {
    const template = templates[index % templates.length];
    const title = `${toTitleCase(functionName)} ${template.title}`;
    const fit = scoreIdea(functionName, index, complexity, mode);
    const effort = Math.min(8, 3 + (index % 4) + (complexity === "high" ? 2 : complexity === "medium" ? 1 : 0));
    const id = `${mode}-${index}-${functionName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

    return {
      id,
      title,
      functionName,
      fit,
      effort,
      aiRole: template.aiRole,
      outcome: template.outcome,
      inputs: [
        `${departmentName} examples for ${functionName}`,
        "current process notes or tickets",
        "quality rules, owners, and escalation criteria",
      ],
      nextSteps: template.steps,
      prompt: `You are helping ${departmentName} improve "${functionName}". Create an AI-workable project brief for ${modeLabels[mode].toLowerCase()} work. Priorities: ${priorityText}. Guardrails: ${guardrails}. Include the workflow, AI responsibilities, human review points, data needed, risks, success metrics, and a two-week pilot plan.`,
    };
  });
}

function ideaToText(idea: Idea) {
  return `${idea.title}

Function reviewed: ${idea.functionName}
Fit: ${idea.fit}/100
Effort: ${idea.effort}/10

AI role:
${idea.aiRole}

Expected outcome:
${idea.outcome}

Inputs needed:
- ${idea.inputs.join("\n- ")}

Next steps:
- ${idea.nextSteps.join("\n- ")}

Starter prompt:
${idea.prompt}`;
}

export default function Home() {
  const [department, setDepartment] = useState("Operations Excellence");
  const [rawFunctions, setRawFunctions] = useState(defaultFunctions);
  const [priorities, setPriorities] = useState("reduce queue time, improve handoffs, make reporting less manual");
  const [constraints, setConstraints] = useState("keep managers approving external changes and use existing policy documents as source material");
  const [mode, setMode] = useState<IdeaMode>("optimize");
  const [complexity, setComplexity] = useState("medium");
  const [ideas, setIdeas] = useState<Idea[]>(() =>
    buildIdeas({
      department: "Operations Excellence",
      rawFunctions: defaultFunctions,
      priorities: "reduce queue time, improve handoffs, make reporting less manual",
      constraints: "keep managers approving external changes and use existing policy documents as source material",
      mode: "optimize",
      complexity: "medium",
    }),
  );
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const functions = useMemo(() => parseFunctions(rawFunctions), [rawFunctions]);
  const averageFit = Math.round(ideas.reduce((sum, idea) => sum + idea.fit, 0) / ideas.length);
  const shortlistedIdeas = ideas.filter((idea) => shortlist.includes(idea.id));

  function handleGenerate() {
    setIdeas(
      buildIdeas({
        department,
        rawFunctions,
        priorities,
        constraints,
        mode,
        complexity,
      }),
    );
    setShortlist([]);
    setCopied(null);
  }

  async function copyIdea(idea: Idea) {
    await navigator.clipboard.writeText(ideaToText(idea));
    setCopied(idea.id);
  }

  async function copyShortlist() {
    const text = (shortlistedIdeas.length > 0 ? shortlistedIdeas : ideas.slice(0, 3))
      .map(ideaToText)
      .join("\n\n---\n\n");
    await navigator.clipboard.writeText(text);
    setCopied("shortlist");
  }

  function toggleShortlist(id: string) {
    setShortlist((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#20201d]">
      <section className="border-b border-[#d8d0c1] bg-[#fffdf8]">
        <div className="mx-auto grid min-h-[84vh] max-w-7xl gap-8 px-4 py-5 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
          <div className="flex flex-col justify-between gap-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6d6a60]">
                  AI initiative studio
                </p>
                <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.05] text-[#20201d] sm:text-5xl">
                  Turn department functions into AI-ready work.
                </h1>
              </div>
              <div className="hidden rounded-lg border border-[#d8d0c1] bg-[#f7f4ed] px-4 py-3 text-right sm:block">
                <p className="text-2xl font-semibold text-[#0f766e]">{averageFit}</p>
                <p className="text-xs font-medium text-[#6d6a60]">avg fit</p>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#d8d0c1] bg-[#20201d]">
              <Image
                src="/department-idea-workspace.png"
                alt="AI workspace mapping department functions into initiative cards"
                width={1792}
                height={1024}
                priority
                className="h-full min-h-64 w-full object-cover"
              />
            </div>
          </div>

          <div className="grid content-start gap-4">
            <section className="rounded-lg border border-[#d8d0c1] bg-white p-4 shadow-sm">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-[#3a3934]">
                  Department
                  <input
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    className="rounded-md border border-[#c8c0b2] bg-[#fffdf8] px-3 py-2 text-sm font-normal outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d2ca]"
                  />
                </label>

                <label className="grid gap-2 text-sm font-semibold text-[#3a3934]">
                  Current complexity
                  <select
                    value={complexity}
                    onChange={(event) => setComplexity(event.target.value)}
                    className="rounded-md border border-[#c8c0b2] bg-[#fffdf8] px-3 py-2 text-sm font-normal outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d2ca]"
                  >
                    <option value="low">Low, mostly repeatable</option>
                    <option value="medium">Medium, mixed judgment</option>
                    <option value="high">High, sensitive or complex</option>
                  </select>
                </label>
              </div>

              <label className="mt-4 grid gap-2 text-sm font-semibold text-[#3a3934]">
                Present department functions
                <textarea
                  value={rawFunctions}
                  onChange={(event) => setRawFunctions(event.target.value)}
                  rows={5}
                  className="resize-none rounded-md border border-[#c8c0b2] bg-[#fffdf8] px-3 py-2 text-sm font-normal leading-6 outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d2ca]"
                />
              </label>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm font-semibold text-[#3a3934]">
                  Priorities
                  <textarea
                    value={priorities}
                    onChange={(event) => setPriorities(event.target.value)}
                    rows={3}
                    className="resize-none rounded-md border border-[#c8c0b2] bg-[#fffdf8] px-3 py-2 text-sm font-normal leading-6 outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d2ca]"
                  />
                </label>

                <label className="grid gap-2 text-sm font-semibold text-[#3a3934]">
                  Guardrails
                  <textarea
                    value={constraints}
                    onChange={(event) => setConstraints(event.target.value)}
                    rows={3}
                    className="resize-none rounded-md border border-[#c8c0b2] bg-[#fffdf8] px-3 py-2 text-sm font-normal leading-6 outline-none transition focus:border-[#0f766e] focus:ring-2 focus:ring-[#99d2ca]"
                  />
                </label>
              </div>

              <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#f1ece2] p-1 sm:grid-cols-4">
                  {(Object.keys(modeLabels) as IdeaMode[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setMode(item)}
                      className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                        mode === item
                          ? "bg-[#20201d] text-white"
                          : "text-[#525047] hover:bg-white"
                      }`}
                    >
                      {modeLabels[item]}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0f766e] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#115e59] focus:outline-none focus:ring-2 focus:ring-[#99d2ca]"
                >
                  <span aria-hidden="true">+</span>
                  Generate ideas
                </button>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-[0.72fr_1.28fr]">
              <aside className="rounded-lg border border-[#d8d0c1] bg-[#fffdf8] p-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold">Function scan</h2>
                  <span className="rounded-md bg-[#f7d071] px-2 py-1 text-xs font-bold text-[#4c3a02]">
                    {functions.length} inputs
                  </span>
                </div>

                <div className="mt-4 grid gap-2">
                  {functions.map((item, index) => (
                    <div
                      key={`${item}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#ded7c9] bg-white px-3 py-2"
                    >
                      <span className="text-sm font-medium text-[#3a3934]">{item}</span>
                      <span className="text-xs font-bold text-[#0f766e]">
                        {index % 3 === 0 ? "high" : index % 3 === 1 ? "mid" : "new"}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={copyShortlist}
                  className="mt-4 w-full rounded-md border border-[#20201d] bg-white px-4 py-2 text-sm font-bold text-[#20201d] transition hover:bg-[#20201d] hover:text-white"
                >
                  {copied === "shortlist" ? "Copied" : "Copy shortlist"}
                </button>
              </aside>

              <section className="grid gap-3">
                {ideas.map((idea) => {
                  const selected = shortlist.includes(idea.id);

                  return (
                    <article
                      key={idea.id}
                      className="rounded-lg border border-[#d8d0c1] bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                            {idea.functionName}
                          </p>
                          <h2 className="mt-1 text-xl font-semibold leading-tight text-[#20201d]">
                            {idea.title}
                          </h2>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="rounded-md bg-[#e6f4f1] px-3 py-2">
                            <p className="text-lg font-bold text-[#0f766e]">{idea.fit}</p>
                            <p className="text-[11px] font-semibold uppercase text-[#37635f]">
                              fit
                            </p>
                          </div>
                          <div className="rounded-md bg-[#fff1c7] px-3 py-2">
                            <p className="text-lg font-bold text-[#8a5d00]">{idea.effort}</p>
                            <p className="text-[11px] font-semibold uppercase text-[#6b5419]">
                              effort
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 lg:grid-cols-2">
                        <div className="rounded-md bg-[#f7f4ed] p-3">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d6a60]">
                            AI role
                          </p>
                          <p className="mt-2 text-sm leading-6 text-[#3a3934]">{idea.aiRole}</p>
                        </div>
                        <div className="rounded-md bg-[#eef4fb] p-3">
                          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#506679]">
                            Outcome
                          </p>
                          <p className="mt-2 text-sm leading-6 text-[#273b4d]">{idea.outcome}</p>
                        </div>
                      </div>

                      <div className="mt-4 rounded-md border border-[#ded7c9] bg-[#fffdf8] p-3">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6d6a60]">
                          Starter prompt
                        </p>
                        <p className="mt-2 text-sm leading-6 text-[#3a3934]">{idea.prompt}</p>
                      </div>

                      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          onClick={() => toggleShortlist(idea.id)}
                          className={`rounded-md px-4 py-2 text-sm font-bold transition ${
                            selected
                              ? "bg-[#20201d] text-white"
                              : "border border-[#c8c0b2] bg-white text-[#20201d] hover:border-[#20201d]"
                          }`}
                        >
                          {selected ? "Shortlisted" : "Add to shortlist"}
                        </button>

                        <button
                          type="button"
                          onClick={() => copyIdea(idea)}
                          className="rounded-md bg-[#f7d071] px-4 py-2 text-sm font-bold text-[#3b2b00] transition hover:bg-[#e9bd4a]"
                        >
                          {copied === idea.id ? "Copied" : "Copy AI brief"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
