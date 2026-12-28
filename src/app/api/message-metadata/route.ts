import { streamText, convertToModelMessages, toUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { groq } from "@ai-sdk/groq";
import type { MyUIMessage } from './types';

export async function POST(req: Request){
    try {
        const {messages} : {messages: MyUIMessage[]} = await req.json();

        const result = streamText({
            model: groq("openai/gpt-oss-120b"),
            messages: await convertToModelMessages(messages),
        })

        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ 
                stream: result.stream,
                messageMetadata: ({part}) => {
                    if(part.type === "start"){
                        return {
                            createdAt: Date.now(),
                        }
                    }
                    if(part.type === "finish"){
                        console.log(part.totalUsage);
                        return {
                            totalTokens: part.totalUsage.totalTokens,
                        }
                    }
                }
            }),
        });
    }catch (error){
        console.log("Error streaming chat completion:", error);
        return new Response("Failed to stream chat completion:", {status: 500});
    }
    
}