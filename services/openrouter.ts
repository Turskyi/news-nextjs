interface OpenRouterChatCompletion {
  choices?: Array<{
    finish_reason?: string | null;
    message?: { content?: string | null };
  }>;
}

const model = 'deepseek/deepseek-chat';
const MAX_CONCLUSION_TOKENS = 512;

export const getOpenRouterConclusion = async (
  systemPrompt: string,
  userPrompt: string,
): Promise<{ content: string; model: string }> => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured');
  }

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: MAX_CONCLUSION_TOKENS,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter returned HTTP ${response.status}`);
  }

  const completion: OpenRouterChatCompletion = await response.json();
  if (completion.choices?.[0]?.finish_reason === 'length') {
    throw new Error('OpenRouter response reached its output token limit');
  }

  return {
    content: completion.choices?.[0]?.message?.content?.trim() || '',
    model,
  };
};
