import { streamText, Output, createTextStreamResponse, toTextStream } from "ai";
import { groq } from "@ai-sdk/groq";
import { recipeSchema } from "./schema";

export async function POST(req: Request){
    try{
        const { dish } = await req.json();

        const result = streamText({
            model: groq("openai/gpt-oss-120b"),
            output: Output.object({
                schema: recipeSchema,
            }),
            prompt: `Generate a recipe for ${dish}`
        })

        return createTextStreamResponse({
            stream: toTextStream({ stream: result.stream }),
        });
    }catch(error){
        console.error("Error generating recipe:", error);
        return new Response("Failed to generate recipe", {status: 500});
    }
}