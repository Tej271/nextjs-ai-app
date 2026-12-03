import { streamText, createUIMessageStreamResponse, toUIMessageStream } from 'ai';
import { groq } from "@ai-sdk/groq";


export async function POST(req: Request){
    try{
        const { prompt } = await req.json();
        const result = streamText({
            model: groq("openai/gpt-oss-120b"),
            prompt,
        });

        result.usage.then((usage) => {
            console.log({
                inputTokens: usage.inputTokens,
                outputTokens: usage.outputTokens,
                totalTokens: usage.totalTokens
            })
        })
        
        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ stream: result.stream }), 
        });
    }catch (error){
        console.log("Error:", error);
        return new Response("Failed to generate stream text", {status: 500});
    }
}

