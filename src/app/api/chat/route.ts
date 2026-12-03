import {UIMessage, streamText, convertToModelMessages, toUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { groq } from "@ai-sdk/groq";

export async function POST(req: Request){
    try {
        const {messages} : {messages: UIMessage[]} = await req.json();

        const result = streamText({
            model: groq("openai/gpt-oss-120b"),
            system:
                'You are a friendly teacher who explains concepts using simple analogies. Always relate technical concepts to everyday experiences.',
            messages: await convertToModelMessages(messages),
        })

        result.usage.then((usage) => {
            console.log({
                messageCount: messages.length,
                inputTokens: usage.inputTokens,
                outputTokens: usage.outputTokens,
                totalTokens: usage.totalTokens
            })
        })

        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ stream: result.stream}),
        });
    }catch (error){
        console.log("Error streaming chat completion:", error);
        return new Response("Failed to stream chat completion:", {status: 500});
    }
    
}