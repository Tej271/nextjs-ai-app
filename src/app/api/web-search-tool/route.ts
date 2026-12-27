import {
  streamText,
  UIMessage,
  convertToModelMessages,
  InferUITools,
  UIDataTypes,
  stepCountIs,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from "ai";
import { groq } from "@ai-sdk/groq";
import { google } from "@ai-sdk/google";

const tools = {
  web_search_preview: google.tools.googleSearch({})
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const result = streamText({
      model: google("gemini-nano-banana-2.1"),
      messages: await convertToModelMessages(messages),
      tools,
      stopWhen: stepCountIs(2),
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ 
        stream: result.stream,
        sendSources: true
      }),
    });
  } catch (error) {
    console.error("Error streaming chat completion:", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}