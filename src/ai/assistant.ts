import { PANTRY_TOOLS, describeState, executePantryTool } from '@/ai/tools';
import { PantryActions, PantryState } from '@/state/pantry-context';

const MODEL = 'claude-opus-4-8';
const MAX_TOOL_ROUNDS = 6;
const ENDPOINT = 'https://api.anthropic.com/v1/messages';

export type ChatRole = 'user' | 'assistant';
export type ChatMessage = { id: string; role: ChatRole; text: string };

// Minimal Messages API content-block shapes we use.
type TextBlock = { type: 'text'; text: string };
type ToolUseBlock = { type: 'tool_use'; id: string; name: string; input: Record<string, unknown> };
type ResponseBlock = TextBlock | ToolUseBlock | { type: string; [k: string]: unknown };
type ToolResultBlock = { type: 'tool_result'; tool_use_id: string; content: string };
type ApiMessage = { role: ChatRole; content: string | ResponseBlock[] | ToolResultBlock[] };

type ApiResponse = {
  content: ResponseBlock[];
  stop_reason: string | null;
  error?: { type: string; message: string };
};

function systemPrompt(state: PantryState): string {
  return [
    'You are the assistant inside "Pantry", a household food-stock app.',
    'You help the user track and manage what food they have, across storage locations (Pantry, Fridge, Freezer, Garage, and any custom ones), plus a grocery shopping list.',
    'Use the provided tools to make changes directly — add/remove/move stock, adjust quantities, manage locations, and manage the grocery list — so the user never has to do manual upkeep.',
    'Guidance:',
    '- When the user mentions using or finishing food ("we ran out of milk", "used 2 eggs"), adjust the stock quantity accordingly.',
    '- When something runs low or out, offer to add it to the grocery list (and do so if they agree).',
    '- Resolve item and location names case-insensitively against the current state below. If a name is ambiguous or missing, ask a brief clarifying question instead of guessing.',
    '- After making changes, confirm what you did in one short sentence. Do not narrate your reasoning or restate the whole inventory unless asked.',
    'Respond with your final answer only — no exploratory thinking in the response text.',
    '',
    'CURRENT STATE:',
    describeState(state),
  ].join('\n');
}

async function callClaude(apiKey: string, system: string, messages: ApiMessage[]): Promise<ApiResponse> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      // Allows direct calls from app/browser environments (no CORS proxy needed).
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2048,
      system,
      tools: PANTRY_TOOLS,
      messages,
    }),
  });

  const data = (await res.json()) as ApiResponse;
  if (!res.ok) {
    const msg = data?.error?.message ?? `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

/**
 * Run one assistant turn: send the conversation, execute any tool calls against the
 * live store, and loop until Claude produces a final text answer.
 */
export async function runAssistant(
  apiKey: string,
  history: ChatMessage[],
  snapshot: () => PantryState,
  actions: PantryActions,
): Promise<string> {
  const messages: ApiMessage[] = history.map((m) => ({ role: m.role, content: m.text }));

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await callClaude(apiKey, systemPrompt(snapshot()), messages);

    if (response.stop_reason !== 'tool_use') {
      const text = response.content
        .filter((b): b is TextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('\n')
        .trim();
      return text || 'Done.';
    }

    // Echo the assistant turn back, then return all tool results in one user message.
    messages.push({ role: 'assistant', content: response.content });
    const toolResults: ToolResultBlock[] = [];
    for (const block of response.content) {
      if (block.type === 'tool_use') {
        const tu = block as ToolUseBlock;
        let result: string;
        try {
          result = executePantryTool(tu.name, tu.input ?? {}, snapshot, actions);
        } catch (e) {
          result = `Error running ${tu.name}: ${e instanceof Error ? e.message : String(e)}`;
        }
        toolResults.push({ type: 'tool_result', tool_use_id: tu.id, content: result });
      }
    }
    messages.push({ role: 'user', content: toolResults });
  }

  return 'I made several changes but stopped to avoid looping. Check your stock and let me know if anything looks off.';
}
