import {
  streamText,
  Output,
  toTextStream,
  createTextStreamResponse,
} from "ai";
import { groq } from "@ai-sdk/groq";
import { pokemonSchema } from "./schema";

export async function POST(req: Request) {
  try {
    const { type } = await req.json();

    const result = streamText({
      model: groq("openai/gpt-oss-120b"),
      output: Output.array({
        element: pokemonSchema,
      }),
      prompt: `Generate a list of 5 ${type} type pokemon`,
    });

    return createTextStreamResponse({
      stream: toTextStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error("Error generating pokemon:", error);
    return new Response("Failed to generate pokemon", { status: 500 });
  }
}
