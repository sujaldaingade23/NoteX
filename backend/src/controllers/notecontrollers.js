import mongoose from "mongoose";
import Note from "../models/Note.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

export async function getallnote(req, res) {
  try {
    const notes = await Note.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    console.error("error from getallnote", error);
    res.status(500).json({ message: "Failed to load notes" });
  }
}

export async function getnotebyid(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const note = await Note.findOne({ _id: req.params.id, userId: req.user._id });
    if (!note) return res.status(404).json({ message: "Note not found" });

    res.status(200).json(note);
  } catch (error) {
    console.error("error getnotebyid", error);
    res.status(500).json({ message: "Failed to load note" });
  }
}

export async function createnotes(req, res) {
  try {
    const { title, content, status, priority, dueDate } = req.body;
    const savenote = new Note({
      userId: req.user._id,
      title,
      content,
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate }),
    });

    await savenote.save();
    res.status(201).json(savenote);
  } catch (error) {
    console.error("error from createnotes", error);
    res.status(500).json({ message: "Failed to create note" });
  }
}

export async function updatenotes(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const updates = {};
    for (const key of ["title", "content", "status", "priority", "dueDate"]) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const updatednote = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatednote) return res.status(404).json({ message: "Note not found" });

    res.status(200).json(updatednote);
  } catch (error) {
    console.error("error from updatednote", error);
    res.status(500).json({ message: "Failed to update note" });
  }
}

export async function deletnotes(req, res) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: "Invalid note ID" });
    }

    const deletednote = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deletednote) return res.status(404).json({ message: "Note not found" });

    res.status(200).json(deletednote);
  } catch (error) {
    console.error("error from deletednote", error);
    res.status(500).json({ message: "Failed to delete note" });
  }
}