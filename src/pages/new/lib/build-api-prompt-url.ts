export const JOB_EXTRACTION_PROMPT = `Extract the job from the page text below.
Return ONLY JSON with these keys:
{"title": "", "company": "", "description": "", "url": "", "apply_type": ""}

Rules:
- Use only information I give you. Never guess.
- description: copy the job description as written, do not summarize.
- apply_type: "easy_apply" or "external".
- The page may contain other jobs. Extract only the main one.
- If anything is missing, ask me for it before returning the JSON.
- Return the JSON inside a code block.`;

export const AI_PROVIDERS = [
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    baseUrl: 'https://chatgpt.com/?q=',
  },
  {
    id: 'claude',
    label: 'Claude',
    baseUrl: 'https://claude.ai/new?q=',
  },
] as const;

export type AiProvider = (typeof AI_PROVIDERS)[number]['id'];

export function buildAiPrompt(pageContent: string, jobUrl: string): string {
  return [
    JOB_EXTRACTION_PROMPT.trim(),
    `Job URL: ${jobUrl.trim()}`,
    `Page Content:\n${pageContent.trim()}`,
  ].join('\n\n');
}

export function buildAiPromptUrl(
  provider: AiProvider,
  pageContent: string,
  jobUrl: string,
): string {
  const target = AI_PROVIDERS.find((item) => item.id === provider);
  if (!target) {
    throw new Error(`Unsupported AI provider: ${provider}`);
  }

  const fullPrompt = buildAiPrompt(pageContent, jobUrl);
  return `${target.baseUrl}${encodeURIComponent(fullPrompt)}`;
}
