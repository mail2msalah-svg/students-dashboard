

import express from "express";
import multer from "multer";
import { PDFParse } from "pdf-parse";
import { generateEmbedding } from "../embeddings.js";
import { supabase } from "../supabase.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  }
});
// Get uploaded PDF documents
router.get("/documents", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("document_chunks")
      .select("document_name, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    // Group chunks by document name
    const documents = [];

    for (const item of data) {
      if (!documents.some(doc => doc.name === item.document_name)) {
        documents.push({
          name: item.document_name,
          uploadedAt: item.created_at
        });
      }
    }

    res.json({ documents });

  } catch (error) {
    console.error("Document listing error:", error);

    res.status(500).json({
      error: "Unable to retrieve documents"
    });
  }
});
router.post("/upload", upload.single("pdf"), async (req, res) => {
  let parser;

  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a PDF file"
      });
    }

    parser = new PDFParse({
      data: req.file.buffer
    });

    const data = await parser.getText();
    const text = data.text || "";

    if (!text.trim()) {
      return res.status(400).json({
        error: "No readable text found in PDF"
      });
    }

    const chunks = text.match(/[\s\S]{1,800}/g) || [];
    const records = [];

    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk);

      records.push({
        document_name: req.file.originalname,
        page_number: null,
        content: chunk,
        embedding
      });
    }

    const { error } = await supabase
      .from("document_chunks")
      .insert(records);

    if (error) throw error;

    res.json({
      message: "PDF uploaded and indexed successfully",
      filename: req.file.originalname,
      chunks: records.length
    });

  } catch (error) {
    console.error("PDF upload error:", error);

    res.status(500).json({
      error: "Failed to process PDF"
    });

  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
});

export default router;

