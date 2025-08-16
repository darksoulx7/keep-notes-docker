import { useState, useEffect } from 'react';
import { notesAPI } from '../utils/api';
import toast from 'react-hot-toast';

export const useNotes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await notesAPI.getNotes();
      setNotes(response.data.todos || []);
    } catch (error) {
      console.error('Failed to fetch notes:', error);
      setError('Failed to load notes');
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  };

  const createNote = async (noteData) => {
    try {
      const response = await notesAPI.createNote(noteData);
      const newNote = response.data.todo;
      setNotes(prev => [newNote, ...prev]);
      toast.success('Note created! 📝');
      return { success: true, note: newNote };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create note';
      toast.error(message);
      return { success: false, message };
    }
  };

  const updateNote = async (id, updates) => {
    try {
      const response = await notesAPI.updateNote(id, updates);
      const updatedNote = response.data.todo;
      setNotes(prev => prev.map(note => 
        note._id === id ? updatedNote : note
      ));
      toast.success('Note updated! ✨');
      return { success: true, note: updatedNote };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update note';
      toast.error(message);
      return { success: false, message };
    }
  };

  const toggleNote = async (id) => {
    try {
      const response = await notesAPI.toggleNote(id);
      const updatedNote = response.data.todo;
      setNotes(prev => prev.map(note => 
        note._id === id ? updatedNote : note
      ));
      toast.success(updatedNote.completed ? 'Note completed! 🎉' : 'Note reopened! 📝');
      return { success: true, note: updatedNote };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to toggle note';
      toast.error(message);
      return { success: false, message };
    }
  };

  const deleteNote = async (id) => {
    try {
      await notesAPI.deleteNote(id);
      setNotes(prev => prev.filter(note => note._id !== id));
      toast.success('Note deleted! 🗑️');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete note';
      toast.error(message);
      return { success: false, message };
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const stats = {
    total: notes.length,
    completed: notes.filter(note => note.completed).length,
    pending: notes.filter(note => !note.completed).length,
  };

  return {
    notes,
    loading,
    error,
    stats,
    fetchNotes,
    createNote,
    updateNote,
    toggleNote,
    deleteNote,
  };
};