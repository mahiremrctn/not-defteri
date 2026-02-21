const fs = require('fs').promises;
const path = require('path');
const notesPath = path.join(__dirname, '..', 'models', 'notes.json');

const getAllNotes = async (req, res) => {
    try {
        const data = await fs.readFile(notesPath, 'utf8');
        const notes = JSON.parse(data || '[]');
        // Only show notes for the specific user
        const userNotes = notes.filter(n => n.userId === req.user.id);
        res.json(userNotes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createNote = async (req, res) => {
    try {
        const { title, content } = req.body;
        const data = await fs.readFile(notesPath, 'utf8');
        const notes = JSON.parse(data || '[]');

        const newNote = {
            id: Date.now().toString(),
            userId: req.user.id, // Comes from auth middleware
            title,
            content
        };

        notes.push(newNote);
        await fs.writeFile(notesPath, JSON.stringify(notes, null, 2));
        res.status(201).json(newNote);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await fs.readFile(notesPath, 'utf8');
        let notes = JSON.parse(data || '[]');
        
        notes = notes.filter(n => n.id !== id);
        await fs.writeFile(notesPath, JSON.stringify(notes, null, 2));
        res.json({ message: "Note deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getAllNotes, createNote, deleteNote };