import ModelClient, { isUnexpected } from "@azure-rest/ai-inference";
import { AzureKeyCredential } from "@azure/core-auth";

/**
 * Get a chat completion from the GitHub Models (Azure OpenAI) service.
 * @param messages - Array of chat messages (system/user/assistant).
 * @param options - Optional parameters (temperature, top_p, model).
 * @returns The content of the AI's response.
 */
export async function getChatCompletion(
  messages: { role: "system" | "user" | "assistant"; content: string }[],
  options?: { temperature?: number; top_p?: number; model?: string }
): Promise<string> {
  const tokenEnv = process.env["GITHUB_AI_TOKEN"];
  if (typeof tokenEnv === "undefined" || tokenEnv === null) throw new Error("GITHUB_AI_TOKEN is not set in environment variables.");
  const token: string = tokenEnv;
  const endpoint = "https://models.github.ai/inference";
  const model = options?.model || "openai/gpt-4.1";

  const client = ModelClient(endpoint, new AzureKeyCredential(token));

  const response = await client.path("/chat/completions").post({
    body: {
      messages,
      temperature: options?.temperature ?? 1.0,
      top_p: options?.top_p ?? 1.0,
      model,
    },
  });

  if (isUnexpected(response)) {
    throw response.body.error;
  }

  const content = response.body.choices[0].message.content;
  if (typeof content !== 'string' || content === null) {
    throw new Error('AI response did not contain content.');
  }
  return content;
} 