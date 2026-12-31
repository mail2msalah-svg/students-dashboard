
import express from "express";
import cors from "cors";
import studentRoutes from "./routes/students.js";
import chatRoutes from "./routes/chatRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Student Dashboard Backend is running!",
    status: "Success"
  });
});

// Student routes
app.use("/students", studentRoutes);

// Groq chatbot routes
app.use("/chat", chatRoutes);

// PDF upload routes
app.use("/pdf", pdfRoutes);

// 404 route
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});




