import {UIMessage, streamText, convertToModelMessages, createUIMessageStreamResponse, toUIMessageStream } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(req: Request){
    try{
        const {messages} : {messages: UIMessage[]} = await req.json();

        const result = streamText({
            model: google("gemini-3.5-flash-lite"),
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