import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2, Trash2, Send } from 'lucide-react';
import { formatDistanceToNow } from '../utils/dateUtils';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface Comment {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string | null;
  };
}

interface CommentsProps {
  postId: string;
}

export function Comments({ postId }: CommentsProps) {
  const { user, session } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadComments();
  }, [postId]);

  const loadComments = async () => {
    try {
      const res = await fetch(`${API_URL}/comments.php?post_id=${postId}`, {
        headers: { 'Authorization': `Bearer ${session}` }
      });
      if (!res.ok) throw new Error('Failed to fetch comments');
      const data = await res.json();
      setComments(data || []);
    } catch (error) {
      console.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || submitting || !session) return;
    
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/comments.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session}`
        },
        body: JSON.stringify({
          post_id: postId,
          content: newComment.trim()
        })
      });
      
      if (!res.ok) throw new Error('Failed to post comment');
      
      setNewComment('');
      loadComments();
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm('Delete this comment?') || !session) return;
    try {
      const res = await fetch(`${API_URL}/comments.php?id=${commentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session}`
        }
      });
      if (!res.ok) throw new Error('Failed to delete comment');
      loadComments();
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <div className="space-y-4 mb-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3 group">
            {comment.profiles.avatar_url ? (
              <img src={comment.profiles.avatar_url} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
            ) : (
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-gray-600 text-xs font-semibold">{comment.profiles.display_name?.[0] || 'U'}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="bg-gray-50 rounded-2xl rounded-tl-none px-4 py-2">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="font-medium text-sm text-gray-900">{comment.profiles.display_name}</span>
                  {user?.id === comment.user_id && (
                    <button 
                      onClick={() => handleDelete(comment.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-gray-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-800 break-words">{comment.content}</p>
              </div>
              <span className="text-xs text-gray-400 mt-1 ml-2 block">
                {formatDistanceToNow(comment.created_at)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 text-sm py-2 px-4 bg-gray-50"
        />
        <button
          type="submit"
          disabled={!newComment.trim() || submitting}
          className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
