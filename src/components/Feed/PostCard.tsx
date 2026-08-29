import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Heart, MessageCircle, Trash2, MapPin, Calendar } from 'lucide-react';
import { formatDistanceToNow } from '../utils/dateUtils';
import { Comments } from './Comments';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface PostCardProps {
  post: {
    id: string;
    user_id: string;
    content: string;
    media_urls: string[];
    location_name?: string | null;
    meetup_time?: string | null;
    likes_count: number;
    liked_by_users?: string | null;
    comments_count: number;
    created_at: string;
    user_has_liked?: boolean;
    profiles: {
      username: string;
      display_name: string;
      avatar_url: string | null;
    };
  };
  onUpdate: () => void;
}

export function PostCard({ post, onUpdate }: PostCardProps) {
  const { user, session } = useAuth();
  const [liked, setLiked] = useState(post.user_has_liked || false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);

  const handleLike = async () => {
    if (!user || !session || likeLoading) return;
    setLikeLoading(true);

    try {
      const res = await fetch(`${API_URL}/posts.php?action=like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session}`
        },
        body: JSON.stringify({ post_id: post.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setLiked(data.status === 'liked');
      onUpdate();
    } catch (error) {
      console.error('Error toggling like:', error);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?') || !session) return;

    try {
      const res = await fetch(`${API_URL}/posts.php?id=${post.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session}`
        }
      });
      
      if (!res.ok) throw new Error('Failed to delete post');
      onUpdate();
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const isOwner = user?.id === post.user_id;
  const isMeetup = post.location_name || post.meetup_time;

  return (
    <div className={`bg-white rounded-xl shadow-sm border ${isMeetup ? 'border-blue-200 shadow-blue-50' : 'border-gray-200'} p-6`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex gap-3">
          {post.profiles.avatar_url ? (
            <img src={post.profiles.avatar_url} alt={post.profiles.display_name} className="w-10 h-10 rounded-full" />
          ) : (
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-semibold">{post.profiles.display_name?.[0] || 'U'}</span>
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900">{post.profiles.display_name}</h3>
            <p className="text-sm text-gray-500">@{post.profiles.username} · {formatDistanceToNow(post.created_at)}</p>
          </div>
        </div>

        {isOwner && (
          <button
            onClick={handleDelete}
            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {isMeetup && (
        <div className="mb-4 bg-blue-50 border border-blue-100 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2 text-blue-900 font-semibold text-sm">
            <span className="bg-blue-200 text-blue-800 px-2 py-0.5 rounded text-xs uppercase tracking-wider">Meetup</span>
          </div>
          {post.location_name && (
            <div className="flex items-center gap-2 text-blue-800 text-sm">
              <MapPin className="w-4 h-4" />
              <span>{post.location_name}</span>
            </div>
          )}
          {post.meetup_time && (
            <div className="flex items-center gap-2 text-blue-800 text-sm">
              <Calendar className="w-4 h-4" />
              <span>{new Date(post.meetup_time).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
            </div>
          )}
        </div>
      )}

      <p className="text-gray-900 mb-4 whitespace-pre-wrap">{post.content}</p>

      {post.media_urls && post.media_urls.length > 0 && (
        <div className="mb-4 rounded-xl overflow-hidden max-h-[350px] border border-gray-100 bg-gray-50 flex items-center justify-center">
          <img 
            src={post.media_urls[0]} 
            alt="Post attachment" 
            className="w-full h-full object-cover max-h-[350px]" 
            loading="lazy"
          />
        </div>
      )}

      <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
        <button
          onClick={handleLike}
          disabled={likeLoading}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            liked
              ? 'text-red-600 bg-red-50'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">{post.likes_count}</span>
        </button>

        <button 
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            showComments ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">{post.comments_count}</span>
        </button>
      </div>

      {post.liked_by_users && (
        <div className="mt-3 text-xs text-gray-500 flex items-center gap-1.5 px-3 bg-gray-50/50 py-1.5 rounded-lg border border-gray-100 w-fit">
          <Heart className="w-3.5 h-3.5 text-red-500 fill-current" />
          <span>Liked by:</span>
          <span className="font-semibold text-gray-700">{post.liked_by_users}</span>
        </div>
      )}

      {showComments && <Comments postId={post.id} />}
    </div>
  );
}
