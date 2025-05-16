import { NextResponse } from 'next/server';
import { getChatCompletion } from '@/lib/services/aiService';

export async function POST(req: Request, { params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params;
  const { content } = await req.json();

  const prompt: { role: "system" | "user" | "assistant"; content: string }[] = [
    {
      role: "system",
      content: "You are an expert project manager. Analyze the following Markdown documents and extract all actionable tasks and user stories. For each, return a JSON array with: title, description, and type (task or story). Only return valid JSON."
    },
    {
      role: "user",
      content,
    },
  ];

  try {
    const aiResponse = await getChatCompletion(prompt, { temperature: 0.2 });
    return NextResponse.json({ result: aiResponse });
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "AI error" }, { status: 500 });
  }
} 