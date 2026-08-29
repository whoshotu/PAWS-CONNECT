import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { HealthRecordCard } from './HealthRecordCard';
import { AddHealthRecordModal } from './AddHealthRecordModal';
import { Plus, Loader2, Activity, ClipboardList } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface HealthRecord {
  id: string;
  record_type: string;
  title: string;
  description: string;
  record_date: string;
  veterinarian: string;
  attachments: string[];
  metadata?: Record<string, string>;
}

interface HealthRecordsListProps {
  petId: string;
  petName: string;
}

export function HealthRecordsList({ petId, petName }: HealthRecordsListProps) {
  const { session } = useAuth();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadRecords();
  }, [petId, session]);

  const loadRecords = async () => {
    if (!session) return;
    try {
      const res = await fetch(`${API_URL}/health.php?pet_id=${petId}`, {
        headers: { 'Authorization': `Bearer ${session}` }
      });
      if (!res.ok) throw new Error('Failed to load health records');
      const data = await res.json();
      setRecords(data || []);
    } catch (error) {
      console.error('Error loading health records:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (recordId: string) => {
    if (!confirm('Are you sure you want to delete this health record?') || !session) return;

    try {
      const res = await fetch(`${API_URL}/health.php?id=${recordId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${session}` }
      });
      if (!res.ok) throw new Error('Failed to delete health record');

      await loadRecords();
    } catch (error) {
      console.error('Error deleting health record:', error);
      alert('Failed to delete health record');
    }
  };

  if (loading) {
    return (
      <div 
        className="flex flex-col items-center justify-center py-20 bg-gray-50 rounded-2xl border border-gray-100"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" aria-hidden="true" />
        <p className="text-gray-500 font-medium">Loading health records...</p>
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  return (
    <section className="space-y-6" aria-labelledby="health-records-heading">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-100 p-2 rounded-lg" aria-hidden="true">
            <Activity className="w-6 h-6 text-blue-600" />
          </div>
          <h3 id="health-records-heading" className="text-2xl font-bold text-gray-900">
            Health Records for <span className="text-blue-600">{petName}</span>
          </h3>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all active:scale-[0.98] shadow-sm shadow-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 w-full sm:w-auto"
          aria-label={`Add new health record for ${petName}`}
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          Add Record
        </button>
      </header>

      {records.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-20 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="bg-blue-50 p-4 rounded-full mb-4" aria-hidden="true">
            <ClipboardList className="w-12 h-12 text-blue-400" />
          </div>
          <h4 className="text-xl font-bold text-gray-900 mb-2">No Health Records Yet</h4>
          <p className="text-gray-500 max-w-md mx-auto mb-6">
            Keep track of vaccinations, checkups, medications, and surgeries in one secure place.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-700 font-semibold rounded-xl hover:bg-blue-100 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            Create First Record
          </button>
        </div>
      ) : (
        <div 
          className="grid gap-4"
          role="feed"
          aria-label="List of health records"
        >
          {records.map((record) => (
            <HealthRecordCard
              key={record.id}
              record={record}
              onDelete={() => handleDelete(record.id)}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddHealthRecordModal
          petId={petId}
          onClose={() => setShowAddModal(false)}
          onSuccess={loadRecords}
        />
      )}
    </section>
  );
}
