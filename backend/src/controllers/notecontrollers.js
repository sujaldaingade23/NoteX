import Note from "../models/Note.js";

export async function getallnote(req, res) {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (error) {
    console.error("error from getallnote", error);
    res.status(500).json({ message: "error of getallnote that it is not working" });
  }
}

export async function getnotebyid(req, res) {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "note not found" });
    res.status(200).json(note);
  } catch (error) {
    console.error("error getnotebyid from ", error);
    res.status(500).json({ message: "error of getnotebyid that it is not working" });
  }
}

export async function createnotes(req, res) {
  try {
    const { title, content } = req.body;
    const savenote = new Note({ title, content });
    await savenote.save();
    res.status(201).json(savenote);
  } catch (error) {
    console.error("error from createnotes", error);
    res.status(500).json({ message: "error of createnotes that it is not working" });
  }
}

export async function updatenotes(req, res) {
  try {
    const { title, content } = req.body;
    const updatednote = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { new: true }
    );

    if (!updatednote) return res.status(404).json({ message: "Note not found" });

    res.status(200).json(updatednote);
  } catch (error) {
    console.error("error from updatednote", error);
    res.status(500).json({ message: "error of updatednote that it is not working" });
  }
}

export async function deletnotes(req, res) {
  try {
    const deletednote = await Note.findByIdAndDelete(req.params.id);

    if (!deletednote) return res.status(404).json({ message: "Note not found" });

    res.status(200).json(deletednote);
  } catch (error) {
    console.error("error from deletednote", error);
    res.status(500).json({ message: "error of deletednote that it is not working" });
  }
}