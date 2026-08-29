import { Calendar, User, FileText, Syringe, Stethoscope, Pill, Scissors, AlertTriangle, Info, Clock, Activity, FileCheck } from 'lucide-react';
import { formatDate } from '../utils/dateUtils';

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

interface HealthRecordCardProps {
  record: HealthRecord;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function HealthRecordCard({ record, onEdit, onDelete }: HealthRecordCardProps) {
  
  const getRecordTypeConfig = (type: string) => {
    const configs: Record<string, { color: string, label: string, icon: JSX.Element }> = {
      vaccination: { 
        color: 'bg-green-100 text-green-800 border-green-200', 
        label: 'Vaccination', 
        icon: <Syringe className="w-3 h-3 mr-1" aria-hidden="true" /> 
      },
      checkup: { 
        color: 'bg-blue-100 text-blue-800 border-blue-200', 
        label: 'Checkup', 
        icon: <Stethoscope className="w-3 h-3 mr-1" aria-hidden="true" /> 
      },
      medication: { 
        color: 'bg-purple-100 text-purple-800 border-purple-200', 
        label: 'Medication', 
        icon: <Pill className="w-3 h-3 mr-1" aria-hidden="true" /> 
      },
      surgery: { 
        color: 'bg-red-100 text-red-800 border-red-200', 
        label: 'Surgery', 
        icon: <Scissors className="w-3 h-3 mr-1" aria-hidden="true" /> 
      },
      allergy: { 
        color: 'bg-orange-100 text-orange-800 border-orange-200', 
        label: 'Allergy', 
        icon: <AlertTriangle className="w-3 h-3 mr-1" aria-hidden="true" /> 
      },
      other: { 
        color: 'bg-gray-100 text-gray-800 border-gray-200', 
        label: 'Other', 
        icon: <Info className="w-3 h-3 mr-1" aria-hidden="true" /> 
      },
    };
    return configs[type] || configs.other;
  };

  const config = getRecordTypeConfig(record.record_type);
  const m = record.metadata || {};

  return (
    <article 
      className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-lg transition-all duration-200 focus-within:ring-2 focus-within:ring-blue-500 relative overflow-hidden"
      aria-labelledby={`record-title-${record.id}`}
    >
      {/* Decorative accent line on the left based on type */}
      <div 
        className={`absolute left-0 top-0 bottom-0 w-1 ${config.color.split(' ')[0]}`}
        aria-hidden="true"
      />

      <header className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${config.color}`}>
              {config.icon}
              {config.label}
            </span>
            
            {/* If there's a vaccine type, display it next to the badge */}
            {record.record_type === 'vaccination' && m.vaccine_type && (
              <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {m.vaccine_type}
              </span>
            )}
          </div>
          <h4 id={`record-title-${record.id}`} className="font-bold text-gray-900 text-xl leading-tight">
            {record.title}
          </h4>
        </div>
      </header>

      {/* Dynamic Metadata Renderings */}
      {Object.keys(m).length > 0 && (
        <div className="mb-4 bg-gray-50/80 rounded-lg p-3 border border-gray-100">
          
          {record.record_type === 'vaccination' && m.next_due_date && (
            <div className="flex items-center text-sm text-orange-700 font-medium bg-orange-50 px-3 py-2 rounded-md border border-orange-100 w-fit">
              <Clock className="w-4 h-4 mr-2" aria-hidden="true" />
              Next Due: {formatDate(m.next_due_date)}
            </div>
          )}

          {record.record_type === 'checkup' && (
            <div className="flex flex-wrap gap-4 text-sm">
              {m.weight && (
                <div className="flex items-center gap-1.5 text-gray-700 font-medium">
                  <Activity className="w-4 h-4 text-blue-500" aria-hidden="true" />
                  Weight: {m.weight} {m.weight_unit || 'lbs'}
                </div>
              )}
              {m.condition && (
                <div className="flex items-center gap-1.5 text-gray-700 font-medium">
                  <FileCheck className="w-4 h-4 text-green-500" aria-hidden="true" />
                  Condition: {m.condition}
                </div>
              )}
            </div>
          )}

          {record.record_type === 'medication' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-700">
              {m.medication_name && <p><span className="font-semibold text-gray-900">Name:</span> {m.medication_name}</p>}
              {m.dosage && <p><span className="font-semibold text-gray-900">Dosage:</span> {m.dosage}</p>}
              {m.frequency && <p><span className="font-semibold text-gray-900">Frequency:</span> {m.frequency}</p>}
            </div>
          )}

          {record.record_type === 'surgery' && (
            <div className="space-y-1 text-sm text-gray-700">
              {m.procedure && <p><span className="font-semibold text-gray-900">Procedure:</span> {m.procedure}</p>}
              {m.outcome && <p><span className="font-semibold text-gray-900">Status:</span> {m.outcome}</p>}
            </div>
          )}
        </div>
      )}

      {record.description && (
        <p className="text-gray-600 text-sm mb-4 leading-relaxed bg-white border border-gray-100 p-3 rounded-lg">
          {record.description}
        </p>
      )}

      <footer className="flex flex-wrap gap-4 text-sm text-gray-500">
        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
          <Calendar className="w-4 h-4" aria-hidden="true" />
          <span>{formatDate(record.record_date)}</span>
        </div>
        
        {record.veterinarian && (
          <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
            <User className="w-4 h-4" aria-hidden="true" />
            <span>{record.veterinarian}</span>
          </div>
        )}
        
        {record.attachments && record.attachments.length > 0 && (
          <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2 py-1 rounded-md">
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>{record.attachments.length} attachment{record.attachments.length > 1 ? 's' : ''}</span>
          </div>
        )}
      </footer>

      {(onEdit || onDelete) && (
        <div className="flex gap-2 mt-5 pt-4 border-t border-gray-100">
          {onEdit && (
            <button
              onClick={onEdit}
              className="px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-label={`Edit record: ${record.title}`}
            >
              Edit Record
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="px-4 py-2 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              aria-label={`Delete record: ${record.title}`}
            >
              Delete Record
            </button>
          )}
        </div>
      )}
    </article>
  );
}
