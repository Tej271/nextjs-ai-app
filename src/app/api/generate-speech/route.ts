import { google } from '@ai-sdk/google';
import { generateSpeech } from "ai";

export async function POST(req: Request){
    try{
        const { text } = await req.json();

        const { audio } = await generateSpeech({
            model: google.speech("gemini-3.8-flash-tts"),
            text,
        })

        return new Response(new Uint8Array(audio.uint8Array), {
            headers: {
                "Content-Type": audio.mediaType || "audio/mpeg",
            },
        })
    }catch(error){
        console.log("Error generating speech:", error);
        return new Response("Failed to generate speech", { status: 500});
    }
}