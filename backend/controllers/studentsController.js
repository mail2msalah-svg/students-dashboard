

import { supabase } from "../supabase.js";

// GET all students
export const getAllStudents = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;

    res.status(200).json({
      count: data.length,
      data
    });
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({ message: error.message });
  }
};

// GET student by ID
export const getStudentById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json(data);
  } catch (error) {
    console.error("Get student error:", error);
    res.status(500).json({ message: error.message });
  }
};

// POST - Add student
export const createStudent = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("students")
      .insert([req.validatedStudent])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: "Student added successfully",
      data
    });
  } catch (error) {
    console.error("Create student error:", error);
    res.status(500).json({ message: error.message });
  }
};

// PUT - Update student
export const updateStudent = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const { data, error } = await supabase
      .from("students")
      .update(req.validatedStudent)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({
      message: "Student updated successfully",
      data
    });
  } catch (error) {
    console.error("Update student error:", error);
    res.status(500).json({ message: error.message });
  }
};

// DELETE student
export const deleteStudent = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const { data, error } = await supabase
      .from("students")
      .delete()
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({
      message: "Student deleted successfully",
      data
    });
  } catch (error) {
    console.error("Delete student error:", error);
    res.status(500).json({ message: error.message });
  }
};


