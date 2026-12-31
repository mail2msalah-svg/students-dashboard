

import express from "express";

import {
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
} from "../controllers/studentsController.js";

import { validateStudent } from "../middleware/validateStudent.js";
import { requireAuth } from "../authMiddleware.js";

const router = express.Router();

// Public routes – guests can view
router.get("/", getAllStudents);
router.get("/:id", getStudentById);

// Protected routes – registered users only
router.post("/", requireAuth, validateStudent, createStudent);
router.put("/:id", requireAuth, validateStudent, updateStudent);
router.delete("/:id", requireAuth, deleteStudent);

export default router;

