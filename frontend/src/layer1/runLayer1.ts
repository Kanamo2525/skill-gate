import type { Layer1Result, StructuralGateResult } from "../types";
import { checkAutonomy } from "./autonomy";
import { checkDescription } from "./description";
import { parseFrontMatter } from "./frontMatter";
import { checkSections } from "./sections";
import { checkToolsConsistency } from "./tools";

export function runLayer1(input: string): Layer1Result {
  const fm = parseFrontMatter(input);

  const gateS1 = fm.gate;
  const sectionCheck = checkSections(fm.body);
  const gateS2 = sectionCheck.gate;
  const sections = sectionCheck.sections;

  const desc = typeof fm.front_matter?.description === "string"
    ? (fm.front_matter.description as string)
    : "";
  const gateS3 = checkDescription(desc);

  const gateS4 = checkToolsConsistency(
    fm.front_matter?.["allowed-tools"],
    sections.procedure,
  );

  const gateS5 = checkAutonomy(fm.front_matter?.["autonomy-level"]);

  const gates: StructuralGateResult[] = [gateS1, gateS2, gateS3, gateS4, gateS5];
  const passed = gates.filter((g) => g.status === "pass").length;
  const failed = gates.length - passed;

  return {
    gates,
    passed,
    failed,
    parsed_front_matter: fm.front_matter,
    body_text: fm.body,
  };
}
