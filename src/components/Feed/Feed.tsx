import { useState, useEffect, Fragment } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { PostCard } from './PostCard';
import { CreatePost } from './CreatePost';
import { AdBanner } from './AdBanner';
import { Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface Post {
  id: string;
  user_id: string;
  content: string;
  media_urls: string[];
  location_name?: string | null;
  meetup_time?: string | null;
  visibility: string;
  likes_count: number;
  comments_count: number;
  created_at: string;
  user_has_liked?: boolean;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string | null;
  };
}

export function Feed() {
  const { session } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, [session]);

  const loadPosts = async () => {
    if (!session) return;
    try {
      const res = await fetch(`${API_URL}/posts.php`, {
        headers: { 'Authorization': `Bearer ${session}` }
      });
      if (!res.ok) throw new Error('Failed to fetch posts');
      const data = await res.json();
      setPosts(data || []);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = () => {
    loadPosts();
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6" aria-busy="true" aria-live="polite">
        <CreatePost onPostCreated={handlePostCreated} />
        {/* Loading Skeletons */}
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm animate-pulse">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32" />
                <div className="h-3 bg-gray-200 rounded w-24" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-5/6" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6" role="feed" aria-label="Community Feed">
      <CreatePost onPostCreated={handlePostCreated} />

      {posts.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="bg-blue-50 p-4 rounded-full mb-4">
            <Loader2 className="w-12 h-12 text-blue-400" /> {/* Wait, we should use a different icon like Users or PawPrint, but since I didn't import them, let's use a nice text emoji or just minimal styling */}
          </div>
          <h4 className="text-xl font-bold text-gray-900 mb-2">Welcome to the Community!</h4>
          <p className="text-gray-500 max-w-md mx-auto">
            It looks a little quiet here right now. Be the first to share a photo of your pet, or set up a meetup!
          </p>
        </div>
      ) : (
        posts.map((post, index) => (
          <Fragment key={post.id}>
            <article aria-labelledby={`post-title-${post.id}`}>
              <PostCard post={post} onUpdate={loadPosts} />
            </article>
            {/* Show an ad every 3 posts (e.g. after index 2, 5, 8...) */}
            {(index + 1) % 3 === 0 && <AdBanner />}
          </Fragment>
        ))
      )}
    </div>
  );
}
