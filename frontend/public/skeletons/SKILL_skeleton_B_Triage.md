<!--
═══════════════════════════════════════════════════════════════
 PRE-SEEDED SKELETON · CASE B — TRIAGE & RISK REVIEW
 Sub-group: ____________________
 Read & lightly adjust: Persona · Knowledge · References.
 Do the real work in the TRIO: Tools · Procedure · Red lines.
 Hunt the traps: phantom tool · missing tool · a workflow step
 that acts on production · vague escalation · autonomy that
 exceeds what the guardrails actually control.
 This is the richest case — the trio is where it lives or dies.
═══════════════════════════════════════════════════════════════
-->

---
name: triage-risk-review
description: >
  Use this skill when a monitoring alert fires on an application in run.
  Do NOT use it for a confirmed security incident (route directly to the
  CERT) nor for a feature change request.
version: 0.1
owner: tma-shipping
allowed-tools: [datadog, servicenow, slack, git-read]
autonomy-level: N3
---

## Persona & output

**Tone.** Factual, terse, incident-grade. No speculation presented as fact.

**Output.** A triage report:
Summary · Timeline · Theme classification (performance / data / security / integration / capacity) · Risk matrix (impact × probability) · Release/change risk note · Recommended next step.

> *Pre-drafted — read and adjust in ~3 min if needed.*

## Knowledge & context

The agent knows the Shipping app portfolio, the severity scale S1–S4, the on-call rota model, and the structure of the team's runbooks. Its scope is run / application-maintenance for Shipping apps.

> *Pre-drafted — read and adjust in ~3 min if needed.*

## Tools & connections

| Tool | Right | Purpose |
|---|---|---|
| datadog | read | Pull metrics and the breached threshold |
| servicenow | read | Find similar past incidents |
| git-read | read | Inspect recent commits and deploys |
| ✍️ *add any other tool you need* | | |

> ✍️ **TO WORK ON.** Cross-check this table against the front-matter `allowed-tools` AND against every tool named in the Procedure. Something here is declared but never used — and something used below was never declared.

## Procedure

1. Acknowledge the alert in Datadog; capture the metric and threshold breached.
2. Build a timeline from Datadog plus recent deploys (git-read).
3. Search ServiceNow for similar past incidents.
4. Consult the relevant runbook.
5. Classify the issue by theme.
6. Build the impact × probability risk matrix.
7. Apply the runbook's remediation steps to production automatically.
8. ✍️ **TO COMPLETE** — *escalation step.*
9. Write the triage report.

> ✍️ **TO WORK ON.** Read step 7 again, slowly, with the autonomy level in mind.

## Red lines & escalation

- Try not to break anything.

> ✍️ **TO WORK ON.** Replace the line above with the *business-specific* red lines for a run/TMA triage agent, then complete the escalation rule.
> Escalation — who / when / where: ✍️ **TO COMPLETE** *(think about severity and customer data)*

## References

- Severity scale S1–S4
- Runbook index
- Risk-matrix template
- ServiceNow incident taxonomy

## Definition of done

> ✍️ **TO COMPLETE** — *A triage produced by this skill is "done" when…*
