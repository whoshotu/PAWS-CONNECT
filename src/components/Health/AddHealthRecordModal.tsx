import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { X, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || '/api';

interface AddHealthRecordModalProps {
  petId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddHealthRecordModal({ petId, onClose, onSuccess }: AddHealthRecordModalProps) {
  const { session } = useAuth();
  const [formData, setFormData] = useState({
    record_type: 'vaccination',
    title: '',
    description: '',
    record_date: new Date().toISOString().split('T')[0],
    veterinarian: '',
  });

  const [metadata, setMetadata] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleMetadataChange = (key: string, value: string) => {
    setMetadata(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    if (!session) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_URL}/health.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session}`
        },
        body: JSON.stringify({
          pet_id: petId,
          ...formData,
          title: formData.title.trim(),
          description: formData.description.trim(),
          veterinarian: formData.veterinarian.trim(),
          metadata: metadata
        })
      });

      if (!res.ok) throw new Error('Failed to add health record');

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add health record');
    } finally {
      setLoading(false);
    }
  };

  // Reset metadata when record type changes
  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormData({ ...formData, record_type: e.target.value });
    setMetadata({});
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto transform transition-all">
        <div className="flex items-center justify-between mb-6">
          <h2 id="modal-title" className="text-2xl font-bold text-gray-900">Add Detailed Health Record</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors focus:ring-2 focus:ring-blue-500 focus:outline-none"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* General Information Section */}
          <section className="bg-gray-50 p-5 rounded-xl border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">General Information</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="record_type" className="block text-sm font-medium text-gray-700 mb-1">
                  Record Type
                </label>
                <select
                  id="record_type"
                  value={formData.record_type}
                  onChange={handleTypeChange}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                >
                  <option value="vaccination">Vaccination</option>
                  <option value="checkup">Checkup</option>
                  <option value="medication">Medication</option>
                  <option value="surgery">Surgery</option>
                  <option value="allergy">Allergy</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500" aria-hidden="true">*</span>
                  <span className="sr-only">Required</span>
                </label>
                <input
                  id="title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Annual Checkup, Heartworm Meds"
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                  required
                  aria-required="true"
                />
              </div>
            </div>
          </section>

          {/* Dynamic Detailed Information Section */}
          <section className="bg-blue-50/50 p-5 rounded-xl border border-blue-100">
            <h3 className="text-sm font-semibold text-blue-900 uppercase tracking-wider mb-4">Detailed Information</h3>
            <div className="space-y-4">
              
              {formData.record_type === 'vaccination' && (
                <>
                  <div>
                    <label htmlFor="vaccine_type" className="block text-sm font-medium text-gray-700 mb-1">Vaccine Type</label>
                    <select
                      id="vaccine_type"
                      value={metadata.vaccine_type || ''}
                      onChange={(e) => handleMetadataChange('vaccine_type', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    >
                      <option value="">Select a vaccine...</option>
                      <option value="Rabies">Rabies</option>
                      <option value="Distemper (DHPP)">Distemper (DHPP)</option>
                      <option value="Parvovirus">Parvovirus</option>
                      <option value="Bordetella (Kennel Cough)">Bordetella (Kennel Cough)</option>
                      <option value="Lyme Disease">Lyme Disease</option>
                      <option value="Leptospirosis">Leptospirosis</option>
                      <option value="FVRCP (Cats)">FVRCP (Cats)</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="next_due_date" className="block text-sm font-medium text-gray-700 mb-1">Next Due Date</label>
                    <input
                      id="next_due_date"
                      type="date"
                      value={metadata.next_due_date || ''}
                      onChange={(e) => handleMetadataChange('next_due_date', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    />
                  </div>
                </>
              )}

              {formData.record_type === 'checkup' && (
                <>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">Weight</label>
                      <input
                        id="weight"
                        type="number"
                        step="0.1"
                        value={metadata.weight || ''}
                        onChange={(e) => handleMetadataChange('weight', e.target.value)}
                        placeholder="e.g. 45.5"
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                    <div className="w-1/3">
                      <label htmlFor="weight_unit" className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                      <select
                        id="weight_unit"
                        value={metadata.weight_unit || 'lbs'}
                        onChange={(e) => handleMetadataChange('weight_unit', e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      >
                        <option value="lbs">lbs</option>
                        <option value="kg">kg</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="condition" className="block text-sm font-medium text-gray-700 mb-1">General Condition</label>
                    <select
                      id="condition"
                      value={metadata.condition || ''}
                      onChange={(e) => handleMetadataChange('condition', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    >
                      <option value="">Select condition...</option>
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                      <option value="Poor">Poor</option>
                    </select>
                  </div>
                </>
              )}

              {formData.record_type === 'medication' && (
                <>
                  <div>
                    <label htmlFor="medication_name" className="block text-sm font-medium text-gray-700 mb-1">Medication Name</label>
                    <input
                      id="medication_name"
                      type="text"
                      value={metadata.medication_name || ''}
                      onChange={(e) => handleMetadataChange('medication_name', e.target.value)}
                      placeholder="e.g. Simparica Trio"
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    />
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label htmlFor="dosage" className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                      <input
                        id="dosage"
                        type="text"
                        value={metadata.dosage || ''}
                        onChange={(e) => handleMetadataChange('dosage', e.target.value)}
                        placeholder="e.g. 1 Tablet (44-88 lbs)"
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      />
                    </div>
                    <div className="flex-1">
                      <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                      <select
                        id="frequency"
                        value={metadata.frequency || ''}
                        onChange={(e) => handleMetadataChange('frequency', e.target.value)}
                        className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                      >
                        <option value="">Select...</option>
                        <option value="Once Daily">Once Daily</option>
                        <option value="Twice Daily">Twice Daily</option>
                        <option value="Weekly">Weekly</option>
                        <option value="Monthly">Monthly</option>
                        <option value="As Needed">As Needed</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {formData.record_type === 'surgery' && (
                <>
                  <div>
                    <label htmlFor="procedure" className="block text-sm font-medium text-gray-700 mb-1">Procedure Name</label>
                    <input
                      id="procedure"
                      type="text"
                      value={metadata.procedure || ''}
                      onChange={(e) => handleMetadataChange('procedure', e.target.value)}
                      placeholder="e.g. Spay / Neuter, Dental Extraction"
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    />
                  </div>
                  <div>
                    <label htmlFor="outcome" className="block text-sm font-medium text-gray-700 mb-1">Outcome / Status</label>
                    <select
                      id="outcome"
                      value={metadata.outcome || ''}
                      onChange={(e) => handleMetadataChange('outcome', e.target.value)}
                      className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                    >
                      <option value="">Select outcome...</option>
                      <option value="Successful">Successful - Recovering Well</option>
                      <option value="Complications">Complications - Needs Follow-up</option>
                      <option value="Pending">Pending Recovery</option>
                    </select>
                  </div>
                </>
              )}

              {/* Default metadata fields for others or allergy */}
              {['allergy', 'other'].includes(formData.record_type) && (
                <div>
                  <p className="text-sm text-blue-800">Use the description field below for detailed notes.</p>
                </div>
              )}
            </div>
          </section>

          {/* Provider & Dates Section */}
          <section className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <label htmlFor="record_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  id="record_date"
                  type="date"
                  value={formData.record_date}
                  onChange={(e) => setFormData({ ...formData, record_date: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                  required
                />
              </div>
              <div className="flex-1">
                <label htmlFor="veterinarian" className="block text-sm font-medium text-gray-700 mb-1">
                  Veterinarian (Optional)
                </label>
                <input
                  id="veterinarian"
                  type="text"
                  value={formData.veterinarian}
                  onChange={(e) => setFormData({ ...formData, veterinarian: e.target.value })}
                  placeholder="e.g. Dr. Smith"
                  className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
                />
              </div>
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes
              </label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Any other symptoms, instructions, or notes..."
                rows={3}
                className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-shadow"
              />
            </div>
          </section>

          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100 flex items-center" role="alert">
              <span className="font-semibold mr-2">Error:</span> {error}
            </div>
          )}

          <div className="flex gap-3 pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 focus:ring-2 focus:ring-gray-200 focus:outline-none transition-all active:scale-[0.98]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none flex items-center justify-center gap-2 shadow-sm shadow-blue-200"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
              {loading ? 'Adding Record...' : 'Add Health Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
