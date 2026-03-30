import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const NOTES_FILE = path.join(process.cwd(), "notes.json");

app.use(cors());
app.use(express.json());

// Helper to read notes
async function readNotes() {
  try {
    const data = await fs.readFile(NOTES_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper to write notes
async function writeNotes(notes: any[]) {
  await fs.writeFile(NOTES_FILE, JSON.stringify(notes, null, 2));
}

// API Routes
app.get("/api/notes", async (req, res) => {
  const notes = await readNotes();
  res.json(notes);
});

app.post("/api/notes", async (req, res) => {
  const { title, content, category, tags } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required" });
  }
  const notes = await readNotes();
  const newNote = {
    id: uuidv4(),
    title,
    content,
    category: category || "General",
    tags: tags || [],
    isDeleted: false,
    updatedAt: new Date().toISOString(),
  };
  notes.push(newNote);
  await writeNotes(notes);
  res.status(201).json(newNote);
});

app.put("/api/notes/:id", async (req, res) => {
  const { id } = req.params;
  const { title, content, category, tags } = req.body;
  const notes = await readNotes();
  const index = notes.findIndex((n: any) => n.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Note not found" });
  }
  notes[index] = {
    ...notes[index],
    title: title || notes[index].title,
    content: content || notes[index].content,
    category: category || notes[index].category,
    tags: tags || notes[index].tags,
    isDeleted: req.body.isDeleted !== undefined ? req.body.isDeleted : notes[index].isDeleted,
    updatedAt: new Date().toISOString(),
  };
  await writeNotes(notes);
  res.json(notes[index]);
});

app.delete("/api/notes/:id", async (req, res) => {
  const { id } = req.params;
  const notes = await readNotes();
  const filteredNotes = notes.filter((n: any) => n.id !== id);
  await writeNotes(filteredNotes);
  res.status(204).send();
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
