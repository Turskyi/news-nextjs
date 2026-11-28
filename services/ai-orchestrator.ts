import { getGroqConclusion } from './groq';
import { getOpenRouterConclusion } from './openrouter';
import { getGeminiConclusion } from './gemini';

export const cleanAIText = (content: string) => {
  // Strip <think> or <thought> tags, even if they aren't closed (handles truncation)
  return content
    .replace(/<(?:think|thought)>[\s\S]*?(?:<\/(?:think|thought)>|$)/gi, '')
    .trim();
};

export const getConclusionWithFallback = async (
  systemPrompt: string,
  userPrompt: string,
): Promise<{ content: string; model: string }> => {
  try {
    const groqResponse = await getGroqConclusion(systemPrompt, userPrompt);
    // Ensure there is actual content left after cleaning the AI tags
    if (groqResponse.content && cleanAIText(groqResponse.content).length > 0) {
      return groqResponse;
    }
    throw new Error('Groq returned empty or unusable thinking-only response');
  } catch (groqError) {
    console.error('Groq failed, trying OpenRouter:', groqError);
    try {
      const openRouterResponse = await getOpenRouterConclusion(
        systemPrompt,
        userPrompt,
      );
      if (openRouterResponse.content && cleanAIText(openRouterResponse.content).length > 0) {
        return openRouterResponse;
      }
      throw new Error('OpenRouter returned empty or unusable thinking-only response');
    } catch (openRouterError) {
      console.error('OpenRouter failed, trying Gemini:', openRouterError);
      try {
        const geminiResponse = await getGeminiConclusion(
          systemPrompt,
          userPrompt,
        );
        if (geminiResponse.content && cleanAIText(geminiResponse.content).length > 0) {
          return geminiResponse;
        }
        throw new Error('Gemini returned empty or unusable thinking-only response');
      } catch (geminiError) {
        console.error('All AI providers failed:', geminiError);
        return {
          content: 'No conclusion available at the moment. Please try again later.',
          model: 'none',
        };
      }
    }
  }
};
