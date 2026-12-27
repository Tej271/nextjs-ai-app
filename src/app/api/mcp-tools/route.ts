import {
  streamText,
  UIMessage,
  convertToModelMessages,
  tool,
  InferUITools,
  UIDataTypes,
  stepCountIs,
  createUIMessageStreamResponse,
  toUIMessageStream,
} from "ai";
import { createMCPClient } from "@ai-sdk/mcp";
import { groq } from "@ai-sdk/groq";
import { z } from "zod";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const tools = {
  getWeather: tool({
    description: "Get the weather for a location",
    inputSchema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
    execute: async ({ city }) => {
      if (city === "Gotham City") {
        return "70°F and cloudy";
      } else if (city === "Metropolis") {
        return "80°F and sunny";
      } else {
        return "Unknown";
      }
    },
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const httpTransport = new StreamableHTTPClientTransport(
      new URL("https://app.mockmcp.com/servers/7sDKjz_h92OC/mcp"),
      {
        requestInit : {
          headers: {
            Authorization: "Bearer mm_srv_a--yIBpuRnHY1NlxCce5zKRCnJzB5mUmLP9x0ElmZYQ9a93b1c4"
          }
        }
      }
    )

    const mcpClient = await createMCPClient({
      transport: httpTransport
    })

    const mcpTools = await mcpClient.tools();

    const result = streamText({
      model: groq("openai/gpt-oss-120b"),
      messages: await convertToModelMessages(messages),
      tools: {...mcpTools, ...tools},
      stopWhen: stepCountIs(2),
      onFinish: async () => {
        await mcpClient.close();
      },
      onError: async (error) => {
        await mcpClient.close();
        console.log("Error during streaming", error)
      }
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error("Error streaming chat completion:", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}