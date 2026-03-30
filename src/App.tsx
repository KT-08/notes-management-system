/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ReactNode, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  HelpCircle, 
  Settings, 
  User, 
  FileText, 
  Bell, 
  Archive, 
  Trash2, 
  Tag,
  Edit2,
  X,
  Bold,
  Italic,
  List,
  Quote,
  Image as ImageIcon,
  Paperclip,
  History,
  ChevronRight,
  MoreVertical,
  Share2
} from 'lucide-react';
import { Note, ViewMode } from './types';

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearchTerm, setActiveSearchTerm] = useState('');
  const [currentNote, setCurrentNote] = useState<Partial<Note> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch('/api/notes');
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      console.error('Failed to fetch notes', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async () => {
    if (!currentNote?.title || !currentNote?.content) {
      alert('Title and content are required');
      return;
    }

    try {
      const method = currentNote.id ? 'PUT' : 'POST';
      const url = currentNote.id ? `/api/notes/${currentNote.id}` : '/api/notes';
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentNote),
      });

      if (res.ok) {
        await fetchNotes();
        setViewMode('dashboard');
        setCurrentNote(null);
      }
    } catch (err) {
      console.error('Failed to save note', err);
    }
  };

  const handleDeleteNote = async (id: string) => {
    try {
      // Soft delete: set isDeleted to true
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: true }),
      });

      if (res.ok) {
        await fetchNotes();
      }
    } catch (err) {
      console.error('Failed to delete note', err);
    }
  };

  const handleRestoreNote = async (id: string) => {
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isDeleted: false }),
      });

      if (res.ok) {
        await fetchNotes();
      }
    } catch (err) {
      console.error('Failed to restore note', err);
    }
  };

  const handlePermanentDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNotes(notes.filter(n => n.id !== id));
      }
    } catch (err) {
      console.error('Failed to permanently delete note', err);
    }
  };

  const startNewNote = () => {
    setCurrentNote({ title: '', content: '', tags: [], category: 'Strategic', isDeleted: false });
    setViewMode('editor');
  };

  const editNote = (note: Note) => {
    setCurrentNote(note);
    setViewMode('editor');
  };

  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(activeSearchTerm.toLowerCase());
    if (viewMode === 'trash') {
      return n.isDeleted && matchesSearch;
    }
    if (viewMode === 'tags' && selectedTag) {
      return !n.isDeleted && n.tags.includes(selectedTag) && matchesSearch;
    }
    return !n.isDeleted && matchesSearch;
  });

  const handleSearch = () => {
    setActiveSearchTerm(searchInput);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const allTags = Array.from(new Set(notes.filter(n => !n.isDeleted).flatMap(n => n.tags)));
  const suggestedTags = ['Work', 'Education', 'Personal'];

  return (
    <div className="flex min-h-screen bg-background text-on-background font-body">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col p-6 bg-slate-50 border-r border-slate-200 z-50">
        <div className="mb-10">
          <h1 className="text-xl font-bold font-headline text-slate-800">Digital Atelier</h1>
          <p className="text-xs text-on-surface-variant font-medium opacity-70">Creative Workspace</p>
        </div>

        <button 
          onClick={startNewNote}
          className="mb-8 flex items-center justify-center gap-2 gradient-primary text-on-primary py-3 px-6 rounded-xl font-headline font-bold hover:scale-105 transition-transform duration-200 shadow-lg shadow-primary/20"
        >
          <Plus size={20} />
          New Note
        </button>

        <nav className="flex-1 space-y-2">
          <SidebarItem 
            icon={<FileText size={18} />} 
            label="Notes" 
            active={viewMode === 'dashboard'} 
            onClick={() => setViewMode('dashboard')}
          />
          <SidebarItem 
            icon={<Trash2 size={18} />} 
            label="Trash" 
            active={viewMode === 'trash'} 
            onClick={() => setViewMode('trash')}
          />
          <div className="pt-4 mt-4 border-t border-slate-200">
            <SidebarItem 
              icon={<Tag size={18} />} 
              label="Tags" 
              active={viewMode === 'tags'} 
              onClick={() => {
                setViewMode('tags');
                setSelectedTag(null);
              }}
            />
            {viewMode === 'tags' && (
              <div className="ml-8 mt-2 space-y-1">
                {allTags.map(tag => (
                  <button 
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`block w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedTag === tag ? 'bg-primary/10 text-primary' : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    # {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="mt-auto flex items-center gap-3 p-2">
          <div className="w-10 h-10 rounded-full bg-surface-container-highest overflow-hidden">
            <img 
              src="https://picsum.photos/seed/alex/100/100" 
              alt="Profile" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <p className="text-sm font-bold font-headline">KT</p>
            <p className="text-xs text-on-surface-variant">Pro Plan</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 min-h-screen relative">
        {/* Top Bar */}
        <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 z-40 border-b border-slate-100">
          <div className="flex-1 max-w-xl">
            <div className="relative group">
              <button 
                onClick={handleSearch}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors"
              >
                <Search size={18} />
              </button>
              <input 
                type="text" 
                placeholder="Search by title and click icon..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full pl-12 pr-4 py-2 bg-surface-container-low border-none rounded-xl focus:ring-2 focus:ring-slate-200 transition-all text-sm placeholder:text-outline-variant"
              />
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <button 
              onClick={() => setViewMode('profile')}
              className="p-2 hover:text-slate-900 transition-colors"
            >
              <User size={20} />
            </button>
          </div>
        </header>

        <div className="pt-24 pb-12 px-12 max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {viewMode === 'profile' ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-2xl mx-auto text-center"
              >
                <div className="mb-8 flex justify-start">
                  <button 
                    onClick={() => setViewMode('dashboard')}
                    className="flex items-center gap-2 text-primary font-bold hover:underline"
                  >
                    <ChevronRight className="rotate-180" size={20} />
                    Back to Home
                  </button>
                </div>
                <div className="bg-surface-container-lowest p-12 rounded-3xl shadow-sm border border-outline-variant/5">
                  <div className="w-32 h-32 rounded-full bg-surface-container-highest mx-auto mb-6 overflow-hidden border-4 border-white shadow-lg">
                    <img 
                      src="https://picsum.photos/seed/alex/200/200" 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h2 className="text-3xl font-headline font-extrabold mb-2">KT</h2>
                  <p className="text-on-surface-variant font-medium">Pro Plan Member</p>
                </div>
              </motion.div>
            ) : viewMode === 'dashboard' || viewMode === 'trash' || viewMode === 'tags' ? (
              <motion.div 
                key={viewMode + (selectedTag || '')}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-12">
                  <h2 className="text-4xl font-headline font-extrabold tracking-tight mb-2">
                    {viewMode === 'dashboard' ? 'My Thoughts' : 
                     viewMode === 'trash' ? 'Trash' : 
                     selectedTag ? `Notes for #${selectedTag}` : 'All Tags'}
                  </h2>
                  <div className="flex items-center gap-4">
                    <span className="px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full text-xs font-semibold tracking-wide">
                      {filteredNotes.length} {viewMode === 'dashboard' ? 'ACTIVE NOTES' : 
                                             viewMode === 'trash' ? 'DELETED NOTES' : 'TAGGED NOTES'}
                    </span>
                    <span className="text-outline-variant text-sm font-medium">
                      Last synced: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {loading ? (
                  <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <>
                    {viewMode === 'tags' && !selectedTag ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {allTags.map(tag => (
                          <button
                            key={tag}
                            onClick={() => setSelectedTag(tag)}
                            className="p-6 bg-surface-container-lowest rounded-2xl border border-outline-variant/10 hover:border-primary/30 hover:bg-primary/5 transition-all text-left group"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Tag size={20} className="text-primary opacity-60 group-hover:opacity-100" />
                              <span className="text-xs font-bold text-outline-variant">
                                {notes.filter(n => !n.isDeleted && n.tags.includes(tag)).length}
                              </span>
                            </div>
                            <span className="font-headline font-bold text-lg">#{tag}</span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
                        {filteredNotes.map((note, idx) => (
                          <NoteCard 
                            key={note.id} 
                            note={note} 
                            isLarge={idx === 0 && viewMode === 'dashboard'} 
                            onEdit={() => (viewMode === 'dashboard' || viewMode === 'tags') && editNote(note)}
                            onDelete={() => viewMode === 'dashboard' || viewMode === 'tags' ? handleDeleteNote(note.id) : handlePermanentDelete(note.id)}
                            onRestore={() => handleRestoreNote(note.id)}
                            isTrash={viewMode === 'trash'}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div 
                key="editor"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex justify-between items-center mb-12">
                  <div className="flex items-center gap-2 text-on-surface-variant">
                    <Edit2 size={14} />
                    <span className="text-xs font-semibold tracking-widest uppercase">Drafting</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setViewMode('dashboard')}
                      className="px-6 py-2.5 text-sm font-semibold text-primary hover:bg-surface-container-highest rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleSaveNote}
                      className="px-8 py-2.5 text-sm font-bold bg-gradient-to-br from-primary to-primary-dim text-on-primary rounded-xl shadow-xl shadow-primary/20 hover:scale-[1.02] transition-transform"
                    >
                      Save Note
                    </button>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-3xl p-12 shadow-sm border border-outline-variant/5">
                  <div className="space-y-8">
                    <div className="relative group">
                      <input 
                        type="text" 
                        placeholder="Untitled Masterpiece"
                        value={currentNote?.title || ''}
                        onChange={(e) => setCurrentNote({ ...currentNote, title: e.target.value })}
                        className="w-full text-5xl font-headline font-extrabold text-on-surface placeholder:text-outline-variant/30 border-none focus:ring-0 p-0 tracking-tight bg-transparent"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      {currentNote?.tags?.map(tag => (
                        <div key={tag} className="flex items-center gap-2 bg-secondary-container text-on-secondary-container px-3 py-1.5 rounded-full text-xs font-medium">
                          <Tag size={12} />
                          <span>{tag}</span>
                          <button onClick={() => setCurrentNote({ ...currentNote, tags: currentNote.tags?.filter(t => t !== tag) })} className="hover:text-error"><X size={12} /></button>
                        </div>
                      ))}
                      <div className="flex items-center gap-2">
                        {suggestedTags.filter(t => !currentNote?.tags?.includes(t)).map(tag => (
                          <button
                            key={tag}
                            onClick={() => setCurrentNote({ ...currentNote, tags: [...(currentNote?.tags || []), tag] })}
                            className="px-3 py-1.5 rounded-full text-xs font-medium border border-outline-variant/20 text-outline hover:bg-surface-container transition-colors"
                          >
                            + {tag}
                          </button>
                        ))}
                        <button 
                          onClick={() => {
                            const tag = prompt('Enter tag name:');
                            if (tag) setCurrentNote({ ...currentNote, tags: [...(currentNote?.tags || []), tag] });
                          }}
                          className="w-8 h-8 rounded-full flex items-center justify-center border border-dashed border-outline-variant text-outline hover:bg-surface-container transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="pt-4">
                      <textarea 
                        placeholder="Start typing your thoughts..."
                        value={currentNote?.content || ''}
                        onChange={(e) => setCurrentNote({ ...currentNote, content: e.target.value })}
                        rows={12}
                        className="w-full text-lg leading-relaxed font-headline text-on-surface placeholder:text-outline-variant/40 border-none focus:ring-0 p-0 resize-none bg-transparent"
                      />
                    </div>

                    <div className="sticky bottom-0 mt-8 pt-6 border-t border-surface-container-high bg-white/50 backdrop-blur-sm flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <ToolbarButton icon={<Bold size={20} />} />
                        <ToolbarButton icon={<Italic size={20} />} />
                        <ToolbarButton icon={<List size={20} />} />
                        <ToolbarButton icon={<Quote size={20} />} />
                        <div className="w-px h-6 bg-surface-container-high mx-2"></div>
                        <ToolbarButton icon={<Paperclip size={20} />} />
                      </div>
                      <div className="flex items-center gap-4 text-xs font-medium text-outline-variant">
                        <span className="flex items-center gap-1">
                          <History size={14} />
                          Last saved 2m ago
                        </span>
                        <span className="text-surface-container-highest">|</span>
                        <span>{currentNote?.content?.split(/\s+/).filter(Boolean).length || 0} Words</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Background Glow */}
        <div className="fixed bottom-0 right-0 -z-10 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full translate-x-1/2 translate-y-1/2"></div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, onClick }: { icon: ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors duration-200 ${
        active 
          ? 'bg-slate-200 text-slate-900 font-bold' 
          : 'text-slate-500 hover:bg-slate-100'
      }`}
    >
      {icon}
      <span className="font-headline text-sm font-medium">{label}</span>
    </button>
  );
}

function NoteCard({ note, isLarge, onEdit, onDelete, onRestore, isTrash }: { note: Note, isLarge?: boolean, onEdit: () => void, onDelete: () => void | Promise<void>, onRestore?: () => void | Promise<void>, isTrash?: boolean, key?: any }) {
  return (
    <div className={`${isLarge ? 'lg:col-span-2' : ''} group`}>
      <div 
        onClick={onEdit}
        className={`bg-surface-container-lowest p-8 rounded-3xl note-card-shadow hover:scale-[1.01] transition-all duration-300 border border-transparent hover:border-outline-variant/10 cursor-pointer overflow-hidden relative ${isTrash ? 'opacity-80' : ''}`}
      >
        <div className="flex justify-between items-start mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-primary opacity-60">{note.category}</span>
          <span className="text-xs text-outline-variant">{new Date(note.updatedAt).toLocaleDateString()}</span>
        </div>
        
        <h3 className={`${isLarge ? 'text-3xl' : 'text-xl'} font-headline font-bold mb-4 leading-tight`}>{note.title}</h3>
        <p className="text-on-surface-variant font-body leading-relaxed mb-8 line-clamp-3">
          {note.content}
        </p>
        
        <div className="flex items-center justify-between border-t border-surface-container pt-6">
          <div className="flex gap-2">
            {note.tags.map(tag => (
              <span key={tag} className="bg-surface-container px-3 py-1 rounded-full text-xs font-medium">{tag}</span>
            ))}
          </div>
          <div className="flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
            {isTrash ? (
              <>
                <button 
                  onClick={(e) => { e.stopPropagation(); onRestore?.(); }}
                  className="text-outline hover:text-primary transition-colors flex items-center gap-1 text-xs font-bold"
                  title="Restore"
                >
                  <History size={18} />
                  Restore
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="text-outline hover:text-error transition-colors flex items-center gap-1 text-xs font-bold"
                  title="Delete Permanently"
                >
                  <Trash2 size={18} />
                  Delete
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={(e) => { e.stopPropagation(); onEdit(); }}
                  className="text-outline hover:text-primary transition-colors"
                >
                  <Edit2 size={18} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(); }}
                  className="text-outline hover:text-error transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolbarButton({ icon }: { icon: ReactNode }) {
  return (
    <button className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors">
      {icon}
    </button>
  );
}
