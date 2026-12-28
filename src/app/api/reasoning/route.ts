import {UIMessage, streamText, convertToModelMessages, toUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { groq } from "@ai-sdk/groq";

export async function POST(req: Request){
    try {
        const {messages} : {messages: UIMessage[]} = await req.json();

        const result = streamText({
            model: groq("openai/gpt-oss-120b"),
            system: `When thinking before answering, write a concise internal plan formatted strictly as:
**<2-4 word bold title>** <One short paragraph summarizing how you will answer the user's request>.`,
            messages: await convertToModelMessages(messages),
            providerOptions: {
                groq: {
                    reasoningEffort: "medium",
                }
            }
        })

        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ 
                stream: result.stream,
                sendReasoning: true,
            }),
        });
    }catch (error){
        console.log("Error streaming chat completion:", error);
        return new Response("Failed to stream chat completion:", {status: 500});
    }
    
}