import {groq as originalGroqAI} from "@ai-sdk/groq";
import { customProvider, defaultSettingsMiddleware, wrapLanguageModel, createProviderRegistry } from "ai";
import { google } from "@ai-sdk/google";

export const customGroqAI = customProvider({
    languageModels: {
        fast: originalGroqAI("openai/gpt-oss-20b"),
        smart: originalGroqAI("openai/gpt-oss-120b"),
        reasoning: wrapLanguageModel({
            model: originalGroqAI("openai/gpt-oss-120b"),
            middleware: defaultSettingsMiddleware({
                settings: {
                    providerOptions: {
                        groq: {
                            reasoningEffort: "high"
                        }
                    }
                }
            })
        })
    },
    fallbackProvider: originalGroqAI,
})

export const customGoogleAI = customProvider({
    languageModels: {
        fast: google("gemini-3.5-flash-lite"),
        smart: google("gemini-helium")
    }
});

export const registry = createProviderRegistry({
    groq: customGroqAI,
    google: customGoogleAI,
});