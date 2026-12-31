

import { useEffect, useState } from "react";

const API_URL = "https://students-dashboard-jriy.onrender.com";

export default function PDFChat() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [documents, setDocuments] = useState([]);
  const [loadingDocuments, setLoadingDocuments] = useState(true);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  async function fetchDocuments() {
    try {
      setLoadingDocuments(true);

      const response = await fetch(`${API_URL}/pdf/documents`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load documents");
      }

      setDocuments(data.documents || []);
    } catch (error) {
      setUploadMessage(error.message);
    } finally {
      setLoadingDocuments(false);
    }
  }

  useEffect(() => {
    fetchDocuments();
  }, []);

  async function handleUpload(e) {
    e.preventDefault();

    if (!file) {
      setUploadMessage("Please select a PDF first.");
      return;
    }

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      setUploading(true);
      setUploadMessage("");

      const response = await fetch(`${API_URL}/pdf/upload`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadMessage(`Successfully uploaded ${data.filename}.`);
      setFile(null);
      e.target.reset();

      await fetchDocuments();
    } catch (error) {
      setUploadMessage(error.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleChat(e) {
    e.preventDefault();

    if (!question.trim()) return;

    const currentQuestion = question.trim();

    setMessages(prev => [
      ...prev,
      { role: "user", content: currentQuestion }
    ]);

    setQuestion("");
    setChatLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: currentQuestion
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Chat request failed");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          sources: data.sources || []
        }
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: error.message
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <section className="pdf-chat-section">
      <h2>PDF Knowledge Base</h2>
      <p>Upload PDF documents and ask questions about their content.</p>

      <form onSubmit={handleUpload} className="pdf-upload-form">
        <input
          type="file"
          accept="application/pdf"
          onChange={e => setFile(e.target.files[0])}
        />

        <button type="submit" disabled={uploading}>
          {uploading ? "Uploading..." : "Upload PDF"}
        </button>
      </form>

      {uploadMessage && <p>{uploadMessage}</p>}

      <div className="document-library">
        <h3>Uploaded Documents</h3>

        {loadingDocuments ? (
          <p>Loading documents...</p>
        ) : documents.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          documents.map((doc, index) => (
            <div className="document-item" key={index}>
              <span>📄 {doc.name}</span>
              <small>
                {new Date(doc.uploadedAt).toLocaleDateString()}
              </small>
            </div>
          ))
        )}
      </div>

      <div className="ai-chat">
        <h2>AI PDF Assistant</h2>

        <div className="chat-messages">
          {messages.length === 0 && (
            <p>Ask me anything about your uploaded PDFs!</p>
          )}

          {messages.map((message, index) => (
            <div key={index} className={`chat-message ${message.role}`}>
              <strong>
                {message.role === "user" ? "You" : "AI Assistant"}
              </strong>

              <p>{message.content}</p>

              {message.sources?.length > 0 && (
                <div>
                  <strong>Sources:</strong>
                  {message.sources.map((source, i) => (
                    <p key={i}>
                      {source.document}
                      {source.page ? ` — Page ${source.page}` : ""}
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleChat} className="chat-input-form">
          <input
            type="text"
            placeholder="Ask a question about your PDFs..."
            value={question}
            onChange={e => setQuestion(e.target.value)}
          />

          <button type="submit" disabled={chatLoading || !question.trim()}>
            {chatLoading ? "Thinking..." : "Send"}
          </button>
        </form>
      </div>
    </section>
  );
}

