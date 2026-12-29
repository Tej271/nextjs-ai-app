import {streamText, convertToModelMessages, UIMessage, toUIMessageStream, createUIMessageStreamResponse } from "ai";
import { registry } from "./models";

export async function POST(req: Request){
    try{
        const {messages}: {messages: UIMessage[]} = await req.json();
        
        const result = streamText({
            model: registry.languageModel("google:smart"),
            messages: await convertToModelMessages(messages),
        });

        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ stream: result.stream}),
        });
    }catch(error){
        console.log("Error streaming chat completion:", error);
        return new Response("Failed to stream chat completion", {status: 500});
    }
}