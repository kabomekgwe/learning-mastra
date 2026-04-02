// ============================================
// Chapter 86: Chain-of-Thought Steering
// File: src/mastra/orchestration/cot-steerer.ts
// ============================================
//
// Guide agent reasoning through explicit thinking steps.
// Define reasoning templates that structure the agent's thought process.
//
// KEY CONCEPTS:
// 1. Reasoning template — predefined steps the agent must follow
// 2. Step-by-step enforcement — each step produces structured output
// 3. Reasoning validation — check each step before proceeding
// 4. Template library — reusable reasoning patterns

import { Agent } from "@mastra/core/agent";

export interface ReasoningStep {
  name: string;
  prompt: string; // what to think about
  outputKey: string; // key in accumulated context
}

export interface ReasoningTemplate {
  name: string;
  description: string;
  steps: ReasoningStep[];
}

export interface StepResult {
  stepName: string;
  output: string;
  durationMs: number;
}

export interface CoTResult {
  templateName: string;
  steps: StepResult[];
  finalOutput: string;
  totalDurationMs: number;
  context: Record<string, string>;
}

/** Build a prompt that includes all accumulated context plus the current step. */
function buildStepPrompt(
  context: Record<string, string>,
  step: ReasoningStep
): string {
  const lines = ["Here is the context so far:\n"];
  for (const [key, value] of Object.entries(context)) {
    lines.push(`[${key}]: ${value}\n`);
  }
  lines.push(`Now, ${step.prompt}`);
  lines.push(
    "Respond with ONLY the output for this step. Be concise but thorough."
  );
  return lines.join("\n");
}

export class CoTSteerer {
  private templates = new Map<string, ReasoningTemplate>();

  constructor() {
    // Pre-define built-in templates
    this.addTemplate({
      name: "content-creation",
      description: "Step-by-step content creation process",
      steps: [
        {
          name: "Understand audience",
          prompt: "identify the target audience for this content. Who are they, what do they care about?",
          outputKey: "audience",
        },
        {
          name: "Research angle",
          prompt: "based on the audience, determine the best angle or hook for this content. What unique perspective can we offer?",
          outputKey: "angle",
        },
        {
          name: "Draft hook",
          prompt: "write a compelling opening hook (1-2 sentences) that grabs attention immediately.",
          outputKey: "hook",
        },
        {
          name: "Write body",
          prompt: "write the main body of the content, building on the hook and angle. Keep it engaging and value-packed.",
          outputKey: "body",
        },
        {
          name: "Add CTA",
          prompt: "write a strong call-to-action that fits the content naturally. Combine the hook, body, and CTA into a final polished piece.",
          outputKey: "final",
        },
      ],
    });

    this.addTemplate({
      name: "problem-analysis",
      description: "Structured problem analysis and recommendation",
      steps: [
        {
          name: "Identify problem",
          prompt: "clearly define the core problem. What exactly is going wrong?",
          outputKey: "problem",
        },
        {
          name: "List causes",
          prompt: "list the top 3-5 possible root causes of this problem.",
          outputKey: "causes",
        },
        {
          name: "Evaluate solutions",
          prompt: "for each root cause, propose a concrete solution. Evaluate the pros and cons of each.",
          outputKey: "solutions",
        },
        {
          name: "Recommend best",
          prompt: "select the single best solution or combination of solutions to recommend.",
          outputKey: "recommendation",
        },
        {
          name: "Justify",
          prompt: "write a concise justification for the recommendation, including expected impact and timeline.",
          outputKey: "justification",
        },
      ],
    });

    this.addTemplate({
      name: "brand-strategy",
      description: "Brand strategy analysis and planning",
      steps: [
        {
          name: "Analyze brand position",
          prompt: "analyze the current brand positioning. What does the brand stand for and how is it perceived?",
          outputKey: "position",
        },
        {
          name: "Identify gaps",
          prompt: "identify gaps between current brand perception and desired positioning. Where are the opportunities?",
          outputKey: "gaps",
        },
        {
          name: "Propose actions",
          prompt: "propose 3-5 concrete actions to close the identified gaps and strengthen brand positioning.",
          outputKey: "actions",
        },
        {
          name: "Predict outcomes",
          prompt: "predict the expected outcomes if these actions are executed. Include both short-term and long-term effects.",
          outputKey: "outcomes",
        },
      ],
    });
  }

  /** Register a reasoning template. */
  addTemplate(template: ReasoningTemplate): void {
    this.templates.set(template.name, template);
  }

  /** Run an agent through a reasoning template step by step. */
  async run(
    agent: Agent,
    templateName: string,
    input: string
  ): Promise<CoTResult> {
    const template = this.templates.get(templateName);
    if (!template) {
      throw new Error(`Template "${templateName}" not found`);
    }

    const context: Record<string, string> = { input };
    const steps: StepResult[] = [];
    const startTime = Date.now();

    for (const step of template.steps) {
      const stepStart = Date.now();
      const prompt = buildStepPrompt(context, step);
      const response = await agent.generate(prompt);
      const output =
        typeof response.text === "string" ? response.text : String(response.text);

      context[step.outputKey] = output;
      steps.push({
        stepName: step.name,
        output,
        durationMs: Date.now() - stepStart,
      });
    }

    const lastStep = steps[steps.length - 1];

    return {
      templateName,
      steps,
      finalOutput: lastStep?.output ?? "",
      totalDurationMs: Date.now() - startTime,
      context,
    };
  }

  /** List all registered template names. */
  getTemplateNames(): string[] {
    return [...this.templates.keys()];
  }
}
