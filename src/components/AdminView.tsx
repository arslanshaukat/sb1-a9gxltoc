import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, LogOut, Eye, EyeOff, GripVertical } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Link, NewLink } from '../types';
import LinkEditor from './LinkEditor';

interface AdminViewProps {
  onSignOut: () => void;
}

export default function AdminView({ onSignOut }: AdminViewProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    loadLinks();
  }, []);

  async function loadLinks() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('links')
        .select('*')
        .eq('user_id', user.id)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setLinks(data || []);
    } catch (error) {
      console.error('Error loading links:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(newLink: NewLink) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const maxOrder = links.length > 0 ? Math.max(...links.map(l => l.display_order)) : -1;

      const { error } = await supabase.from('links').insert({
        ...newLink,
        user_id: user.id,
        display_order: maxOrder + 1,
      });

      if (error) throw error;
      await loadLinks();
      setIsCreating(false);
    } catch (error) {
      console.error('Error creating link:', error);
      alert('Failed to create link');
    }
  }

  async function handleUpdate(id: string, updates: Partial<NewLink>) {
    try {
      const { error } = await supabase
        .from('links')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      await loadLinks();
      setEditingLink(null);
    } catch (error) {
      console.error('Error updating link:', error);
      alert('Failed to update link');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this link?')) return;

    try {
      const { error } = await supabase.from('links').delete().eq('id', id);
      if (error) throw error;
      await loadLinks();
    } catch (error) {
      console.error('Error deleting link:', error);
      alert('Failed to delete link');
    }
  }

  async function toggleActive(link: Link) {
    await handleUpdate(link.id, { is_active: !link.is_active });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600 text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">Link Manager</h1>
            <p className="text-xs sm:text-sm text-gray-600 truncate">GT International Inc</p>
          </div>
          <button
            onClick={onSignOut}
            className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 text-sm sm:text-base text-gray-700 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 rounded-lg transition-colors flex-shrink-0"
          >
            <LogOut size={18} className="sm:w-5 sm:h-5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="mb-4 sm:mb-6">
          <button
            onClick={() => setIsCreating(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 sm:px-6 py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg"
          >
            <Plus size={20} />
            Add New Link
          </button>
        </div>

        {links.length === 0 ? (
          <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-8 sm:p-12 text-center">
            <p className="text-gray-600 text-base sm:text-lg mb-2">No links yet</p>
            <p className="text-gray-500 text-sm">Click "Add New Link" to create your first link</p>
          </div>
        ) : (
          <div className="space-y-3">
            {links.map((link) => (
              <div
                key={link.id}
                className="bg-white rounded-lg border border-gray-200 p-3 sm:p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-2 sm:gap-4">
                  <button className="hidden sm:block text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing pt-1">
                    <GripVertical size={20} />
                  </button>

                  <div className="text-2xl sm:text-3xl flex-shrink-0 pt-1">{link.icon}</div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base break-words">{link.title}</h3>
                    {link.description && (
                      <p className="text-xs sm:text-sm text-gray-600 mb-1 break-words">{link.description}</p>
                    )}
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm text-blue-600 hover:underline break-all block"
                    >
                      {link.url}
                    </a>
                  </div>

                  <div className="flex sm:flex-row flex-col items-center gap-1 sm:gap-2 flex-shrink-0">
                    <button
                      onClick={() => toggleActive(link)}
                      className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                        link.is_active
                          ? 'text-green-600 hover:bg-green-50 active:bg-green-100'
                          : 'text-gray-400 hover:bg-gray-100 active:bg-gray-200'
                      }`}
                      title={link.is_active ? 'Hide link' : 'Show link'}
                    >
                      {link.is_active ? <Eye size={18} className="sm:w-5 sm:h-5" /> : <EyeOff size={18} className="sm:w-5 sm:h-5" />}
                    </button>

                    <button
                      onClick={() => setEditingLink(link)}
                      className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 active:bg-blue-100 rounded-lg transition-colors"
                      title="Edit link"
                    >
                      <Edit2 size={18} className="sm:w-5 sm:h-5" />
                    </button>

                    <button
                      onClick={() => handleDelete(link.id)}
                      className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 active:bg-red-100 rounded-lg transition-colors"
                      title="Delete link"
                    >
                      <Trash2 size={18} className="sm:w-5 sm:h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isCreating && (
        <LinkEditor
          onSave={handleCreate}
          onClose={() => setIsCreating(false)}
        />
      )}

      {editingLink && (
        <LinkEditor
          link={editingLink}
          onSave={(updates) => handleUpdate(editingLink.id, updates)}
          onClose={() => setEditingLink(null)}
        />
      )}
    </div>
  );
}
