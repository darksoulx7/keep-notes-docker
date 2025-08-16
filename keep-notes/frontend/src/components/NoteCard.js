import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Edit2, Trash2, Check, X } from 'lucide-react';

const NoteCard = ({ note, onUpdate, onDelete, onToggle }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: note.title || '',
    description: note.description || '',
  });
  const titleRef = useRef(null);
  const contentRef = useRef(null);

  const handleEdit = () => {
    setIsEditing(true);
    setTimeout(() => {
      if (titleRef.current) {
        titleRef.current.focus();
      }
    }, 100);
  };

  const handleSave = async () => {
    if (!editData.title.trim() && !editData.description.trim()) {
      handleDelete();
      return;
    }

    const result = await onUpdate(note._id, {
      title: editData.title.trim(),
      description: editData.description.trim(),
    });
    
    if (result.success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      title: note.title || '',
      description: note.description || '',
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    onDelete(note._id);
  };

  const handleToggleComplete = () => {
    onToggle(note._id);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now - date;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Note colors inspired by Google Keep
  const noteColors = [
    'bg-gray-800/60', // Default dark
    'bg-red-900/30',
    'bg-orange-900/30', 
    'bg-yellow-900/30',
    'bg-green-900/30',
    'bg-teal-900/30',
    'bg-blue-900/30',
    'bg-purple-900/30',
    'bg-pink-900/30',
  ];
  
  const noteColor = noteColors[note._id?.slice(-1).charCodeAt(0) % noteColors.length] || noteColors[0];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      className={`group relative ${noteColor} border border-gray-700/50 rounded-lg p-4 cursor-pointer hover:shadow-lg transition-all duration-200 ${
        note.completed ? 'opacity-70' : ''
      }`}
      onClick={!isEditing ? handleEdit : undefined}
    >
      {isEditing ? (
        <div className="space-y-3">
          <input
            ref={titleRef}
            type="text"
            value={editData.title}
            onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-lg font-medium text-white placeholder-gray-400 resize-none"
            placeholder="Title"
            maxLength={100}
          />
          
          <textarea
            ref={contentRef}
            value={editData.description}
            onChange={(e) => setEditData(prev => ({ ...prev, description: e.target.value }))}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent border-none outline-none text-sm text-gray-300 placeholder-gray-400 resize-none min-h-[60px]"
            placeholder="Take a note..."
            rows={3}
            style={{ 
              height: 'auto',
              minHeight: '60px',
              maxHeight: '200px',
              overflow: 'auto'
            }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = e.target.scrollHeight + 'px';
            }}
          />
          
          <div className="flex justify-end items-center gap-2 pt-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                handleCancel();
              }}
              className="px-3 py-1 text-sm text-gray-400 hover:text-gray-300 hover:bg-gray-700/50 rounded transition-colors"
            >
              Cancel
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                handleSave();
              }}
              className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded transition-colors"
            >
              Done
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="relative">
          {(note.title || note.description) ? (
            <>
              {note.title && (
                <h3 className={`text-lg font-medium text-white mb-2 line-clamp-2 ${
                  note.completed ? 'line-through opacity-70' : ''
                }`}>
                  {note.title}
                </h3>
              )}
              
              {note.description && (
                <p className={`text-sm text-gray-300 mb-3 whitespace-pre-wrap line-clamp-6 ${
                  note.completed ? 'line-through opacity-70' : ''
                }`}>
                  {note.description}
                </p>
              )}
              
              <div className="text-xs text-gray-500 mb-3">
                {formatDate(note.updatedAt || note.createdAt)}
              </div>
              
              {/* Action buttons - appear on hover */}
              <div className="absolute bottom-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleComplete();
                  }}
                  className={`p-2 rounded-full transition-colors ${
                    note.completed 
                      ? 'hover:bg-yellow-500/20 text-yellow-400' 
                      : 'hover:bg-green-500/20 text-green-400'
                  }`}
                  title={note.completed ? 'Mark as incomplete' : 'Mark as complete'}
                >
                  <Check size={14} />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete();
                  }}
                  className="p-2 rounded-full hover:bg-red-500/20 text-red-400 transition-colors"
                  title="Delete note"
                >
                  <Trash2 size={14} />
                </motion.button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-20 text-gray-500">
              <span className="text-sm">Empty note</span>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default NoteCard;