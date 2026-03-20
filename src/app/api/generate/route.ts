import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { teamName, teamType, teamSize, mission, stakeholders } = await req.json();
    if (!teamName?.trim()) {
      return NextResponse.json({ error: "Team name is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert organizational design and team leadership coach. Create clear, inspiring team charters that align teams and set them up for success.`,
        },
        {
          role: "user",
          content: `Create a complete team charter for:

**Team Name:** ${teamName}
**Team Type:** ${teamType || "Cross-functional team"}
**Team Size:** ${teamSize || "5-10 people"}
**Mission / Purpose:** ${mission || "Describe what the team exists to do"}
**Key Stakeholders:** ${stakeholders || "Who depends on this team"}

Generate a complete team charter in markdown with ALL of the following:

## ${teamName} Team Charter

### Team Purpose & Mission
A compelling 2-3 sentence statement of WHY this team exists and the impact it creates.

### Team Responsibilities (3-5 core responsibilities)
1. [responsibility]
2. [responsibility]
3. [responsibility]

### What We Do NOT Do (boundary definition)
Clear scope exclusions to prevent mission creep.

### Team Values & Operating Principles
4-5 core values that govern how the team works together:
- [value 1] — [what it means in practice]
- [value 2] — [what it means in practice]

### Decision-Making Framework
- How decisions are made (consensus / RACI / single owner)
- Decisions this team owns vs. decisions requiring stakeholder input
- Escalation path for disagreements

### Roles & Responsibilities
- Team lead / manager responsibilities
- Key individual contributor roles
- How work is assigned and prioritized

### Meeting Cadence
- Daily standups / stand-downs
- Weekly team sync
- Monthly / quarterly reviews
- 1:1 structure

### Communication Norms
- Preferred communication channels (Slack vs. email)
- Response time expectations
- Documentation standards
- How to raise blockers

### Success Metrics
How do we know if the team is succeeding? 3-5 key metrics or outcomes.

### Stakeholder Expectations
- What stakeholders can expect from this team
- What the team needs from stakeholders
- How to give feedback to the team

### Onboarding New Team Members
First 30-60-90 day expectations.

Format clearly. Make it practical and actionable.`,
        },
      ],
      max_tokens: 1200,
      temperature: 0.62,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Charter generation failed." }, { status: 500 });
  }
}
