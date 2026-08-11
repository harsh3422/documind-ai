import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Generates a grounded answer using retrieved chunks as context.
 * This is the "generation" half of RAG — retrieval happens in vectorSearch.js.
 */
export async function generateAnswer(question, retrievedChunks, history = []) {
  const context = retrievedChunks
    .map((r, i) => `[Source ${i + 1}] (relevance: ${r.score.toFixed(2)})\n${r.chunk.text}`)
    .join("\n\n---\n\n");

  const systemPrompt = `You are DocuMind AI, a document Q&A assistant.
Answer the user's question using ONLY the context sources provided below.
If the answer isn't in the context, say clearly that the document doesn't contain that information — do not make anything up.
Cite which source number(s) you used, e.g. "(Source 1)".

CONTEXT:
${context || "No relevant context found in the document."}`;

  const messages = [
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: "user", content: question },
  ];

  const response = await anthropic.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1000,
    system: systemPrompt,
    messages,
  });

  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock ? textBlock.text : "";
}
