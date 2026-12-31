

import express from "express";
import { groq } from "../groq.js";
import { generateEmbedding } from "../embeddings.js";
import { supabase } from "../supabase.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    // Convert the question into an embedding
    const queryEmbedding = await generateEmbedding(message);

    // Search for relevant PDF content
    const { data: documents, error } = await supabase.rpc(
      "match_document_chunks",
      {
        query_embedding: queryEmbedding,
        match_count: 5
      }
    );

    if (error) throw error;

    if (!documents || documents.length === 0) {
      return res.json({
        reply: "I couldn't find relevant information in the uploaded PDFs. Please upload a document or ask another question."
      });
    }

    // Prepare retrieved PDF context
    const context = documents.map((doc, index) => `
      Document ${index + 1}: ${doc.document_name}
      Content: ${doc.content}
    `).join("\n\n");

    // Generate an answer using Groq
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `You are a helpful PDF assistant.
          Answer questions using only the provided PDF context.
          If the answer is not present in the context, say so.
          Mention the document filename used.
          Do not invent facts.`
        },
        {
          role: "user",
          content: `PDF Context:\n${context}\n\nQuestion: ${message}`
        }
      ]
    });

    res.json({
      reply: completion.choices[0].message.content,
      sources: documents.map(doc => ({
        document: doc.document_name,
        page: doc.page_number
      }))
    });

  } catch (error) {
    console.error("RAG chatbot error:", error);

    res.status(500).json({
      error: "Unable to answer from PDF documents"
    });
  }
});

export default router;
