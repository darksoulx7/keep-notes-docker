import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, User, Search, StickyNote, CheckCircle, Clock, Menu, X, Grid } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNotes } from '../hooks/useTodos';
import NoteCard from '../components/NoteCard';
import AddNoteForm from '../components/AddNoteForm';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent } from '../components/ui/Card';
import { NotesSkeleton } from '../components/ui/NotesSkeleton';
import { cn } from '../lib/utils';

const Dashboard = () => {
  const { user, signout } = useAuth();
  const { notes, loading, stats, createNote, updateNote, toggleNote, deleteNote } = useNotes();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const filteredNotes = notes.filter(note => {
    const matchesSearch = 
      note.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    switch (filter) {
      case 'pending':
        return !note.completed && matchesSearch;
      case 'completed':
        return note.completed && matchesSearch;
      default:
        return matchesSearch;
    }
  });

  const FilterButton = ({ type, label, icon: Icon, count, isActive }) => (
    <Button
      variant={isActive ? "default" : "ghost"}
      onClick={() => setFilter(type)}
      className={cn(
        "w-full justify-start gap-3 h-12",
        isActive && "bg-primary text-primary-foreground"
      )}
    >
      <Icon size={18} />
      <span className="font-medium flex-1 text-left">{label}</span>
      <span className={cn(
        "ml-auto px-2 py-1 rounded-full text-xs",
        isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground"
      )}>
        {count}
      </span>
    </Button>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Modern Google Keep style header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border">
        <div className="px-4 lg:px-6 py-4">
          <div className="flex items-center gap-4">
            {/* Menu button for mobile */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
            >
              <Menu size={20} />
            </Button>

            {/* Logo and title */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                <StickyNote className="w-4 h-4 lg:w-5 lg:h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl lg:text-2xl font-semibold text-foreground">
                Notes
              </h1>
            </div>

            {/* Search bar - Modern style */}
            <div className="flex-1 max-w-2xl mx-4 lg:mx-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search notes..."
                  className="pl-12 h-12 rounded-2xl bg-muted/50 border-border/50 focus:bg-background transition-all"
                />
              </div>
            </div>

            {/* User menu */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                <User size={16} />
                <span className="font-medium text-foreground">{user?.username}</span>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={signout}
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                title="Sign Out"
              >
                <LogOut size={20} />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex relative">
        {/* Google Keep style sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -280, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -280, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed lg:relative top-[80px] lg:top-0 left-0 w-64 lg:w-72 h-[calc(100vh-80px)] lg:h-[calc(100vh-80px)] bg-background/95 lg:bg-background backdrop-blur-xl lg:backdrop-blur-none z-40 lg:z-auto border-r border-border"
            >
              <div className="p-4 lg:p-6 space-y-6">
                {/* Quick Stats */}
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-foreground">
                    Overview
                  </h2>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <Card className="p-3 text-center">
                      <div className="text-lg font-bold text-primary">
                        {stats.total}
                      </div>
                      <div className="text-xs text-muted-foreground">Total</div>
                    </Card>
                    <Card className="p-3 text-center">
                      <div className="text-lg font-bold text-green-500">
                        {stats.completed}
                      </div>
                      <div className="text-xs text-muted-foreground">Done</div>
                    </Card>
                    <Card className="p-3 text-center">
                      <div className="text-lg font-bold text-orange-500">
                        {stats.pending}
                      </div>
                      <div className="text-xs text-muted-foreground">Active</div>
                    </Card>
                  </div>
                </div>

                {/* Filters */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                    Filters
                  </h3>
                  
                  <div className="space-y-1">
                    <FilterButton
                      type="all"
                      label="All Notes"
                      icon={Grid}
                      count={stats.total}
                      isActive={filter === 'all'}
                    />
                    <FilterButton
                      type="pending"
                      label="Active"
                      icon={Clock}
                      count={stats.pending}
                      isActive={filter === 'pending'}
                    />
                    <FilterButton
                      type="completed"
                      label="Completed"
                      icon={CheckCircle}
                      count={stats.completed}
                      isActive={filter === 'completed'}
                    />
                  </div>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main content area - Modern Google Keep style */}
        <main className="flex-1 min-h-[calc(100vh-80px)]">
          <div className="max-w-6xl mx-auto px-4 lg:px-6 py-6">
            {/* Add note form */}
            <div className="mb-8">
              <AddNoteForm onAdd={createNote} />
            </div>

            {/* Content area */}
            {loading ? (
              <NotesSkeleton count={8} />
            ) : filteredNotes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-20"
              >
                <div className="text-6xl mb-6">📝</div>
                <h3 className="text-2xl font-semibold mb-3 text-foreground">
                  {searchQuery ? 'No notes found' : (
                    filter === 'all' ? 'No notes yet' : 
                    filter === 'pending' ? 'No active notes' : 
                    'No completed notes'
                  )}
                </h3>
                <p className="text-muted-foreground text-lg">
                  {searchQuery ? 'Try a different search term' : 
                   filter === 'all' ? 'Start by creating your first note!' :
                   filter === 'pending' ? 'All notes are completed! 🎉' :
                   'Complete some notes to see them here.'}
                </p>
              </motion.div>
            ) : (
              <div className="masonry-grid">
                <AnimatePresence mode="popLayout">
                  {filteredNotes.map((note) => (
                    <motion.div
                      key={note._id}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.2 }}
                      className="break-inside-avoid mb-4"
                    >
                      <NoteCard
                        note={note}
                        onUpdate={updateNote}
                        onDelete={deleteNote}
                        onToggle={toggleNote}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-background/50 backdrop-blur-sm z-30 lg:hidden"
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;