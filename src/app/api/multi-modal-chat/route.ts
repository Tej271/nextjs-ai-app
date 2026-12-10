import {UIMessage, streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream } from "ai";
import { groq } from "@ai-sdk/groq";

export async function POST(req: Request){
    try{
        const {messages} : {messages: UIMessage[]} = await req.json();

        const result = streamText({
            model: groq("qwen/qwen3.8-27b"),
            messages: await convertToModelMessages(messages),
        });

        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ stream: result.stream}),
        });
    }catch(error){
        console.log("Error streaming chat completion:", error);
        return new Response("Failed to stream chat completion:", {status: 500});
    }
}