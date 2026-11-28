import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// The on-demand Groq tier allows 1,000 output tokens per minute. The SDK
// otherwise requests its 2,048-token default, which is rejected before the
// model can generate the short conclusion this app expects.
const MAX_CONCLUSION_TOKENS = 512;

export const getGroqConclusion = async (systemPrompt: string, userPrompt: string): Promise<{ content: string; model: string }> => {
  const model = 'qwen/qwen3.8-27b';
  const chatCompletion = await groq.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: userPrompt,
      },
    ],
    model: model,
    max_tokens: MAX_CONCLUSION_TOKENS,
  });

  return {
    content: chatCompletion.choices[0]?.message?.content?.trim() || '',
    model: model,
  };
};
