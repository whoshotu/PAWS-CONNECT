import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { PostCard } from '../Feed/PostCard';
import { Calendar, MapPin, Send, AlertCircle, Loader2, Users } from 'lucide-react';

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
  liked_by_users?: string | null;
  comments_count: number;
  created_at: string;
  user_has_liked?: boolean;
  profiles: {
    username: string;
    display_name: string;
    avatar_url: string | null;
  };
}

export function Community() {
  const { session } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Meetup Planner State
  const [content, setContent] = useState('');
  const [locationName, setLocationName] = useState('');
  const [meetupTime, setMeetupTime] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMeetups();
  }, [session]);

  const loadMeetups = async () => {
    if (!session) return;
    try {
      const res = await fetch(`${API_URL}/posts.php`, {
        headers: { 'Authorization': `Bearer ${session}` }
      });
      if (!res.ok) throw new Error('Failed to fetch meetups');
      const data = await res.json();
      setPosts(data || []);
    } catch (error) {
      console.error('Error loading meetups:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !locationName.trim() || !meetupTime || !session) {
      setError('Please provide a description, location, and date/time for the meetup.');
      return;
    }

    setError('');
    setSubmitLoading(true);

    try {
      const res = await fetch(`${API_URL}/posts.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session}`
        },
        body: JSON.stringify({
          content: content.trim(),
          visibility: 'public',
          media_urls: [],
          location_name: locationName.trim(),
          meetup_time: meetupTime
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create meetup');

      setContent('');
      setLocationName('');
      setMeetupTime('');
      loadMeetups();
    } catch (err: any) {
      setError(err.message || 'Failed to create meetup');
    } finally {
      setSubmitLoading(false);
    }
  };

  const meetups = posts.filter(post => post.location_name || post.meetup_time);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
          <Users className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Community & Meetups</h2>
          <p className="text-gray-600">Connect, organize playdates, and meet up with other pet parents in your area.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Meetup Planner Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              Plan a Meetup
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What's the plan? (e.g. Dog park playdate for puppies)"
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm resize-none h-24"
                  maxLength={500}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Where</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="e.g. Central Park Dog Run"
                    className="w-full rounded-md border-gray-300 pl-9 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">When</label>
                <input
                  type="datetime-local"
                  value={meetupTime}
                  onChange={(e) => setMeetupTime(e.target.value)}
                  className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-red-800">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full flex items-center justify-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                <Send className="w-4 h-4" />
                {submitLoading ? 'Scheduling...' : 'Schedule Meetup'}
              </button>
            </form>
          </div>
        </div>

        {/* Meetup List */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-2">Upcoming Events</h3>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : meetups.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16 bg-white rounded-xl border border-gray-200">
              <Calendar className="w-12 h-12 text-gray-300 mb-3" />
              <h4 className="text-lg font-bold text-gray-900 mb-1">No upcoming meetups</h4>
              <p className="text-sm text-gray-500 max-w-sm">Be the first to schedule a pet parent playdate or walk using the planner!</p>
            </div>
          ) : (
            meetups.map(post => (
              <PostCard key={post.id} post={post} onUpdate={loadMeetups} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
