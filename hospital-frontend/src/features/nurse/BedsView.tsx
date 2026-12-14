import React, { useEffect, useState } from 'react';
import { nurseService } from '../../services/nurseService';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Bed, UserCheck } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

export const BedsView: React.FC = () => {
  const [beds, setBeds] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    nurseService
      .getMyBeds()
      .then((res) => setBeds(res.data || []))
      .catch(() => setBeds([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Nurse Bed Wards & Occupancy</h1>
        <p className="text-xs text-slate-500 mt-1">Ward bed allocations, patient admission status, and bed telemetry</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <Card key={n} padding="md">
              <div className="h-24 animate-pulse bg-slate-100 rounded-xl" />
            </Card>
          ))}
        </div>
      ) : beds.length === 0 ? (
        <Card padding="lg" className="text-center py-12">
          <Bed className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">No Bed Assignments</h3>
          <p className="text-xs text-slate-400 mt-1">There are currently no ward beds assigned to your shift.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {beds.map((item, idx) => (
            <Card key={item.id ?? idx} padding="md">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold">
                  <Bed className="w-5 h-5" />
                </div>
                <Badge status={item.status || 'available'}>{item.status || 'available'}</Badge>
              </div>
              <h3 className="font-bold text-slate-900">{item.bed_number || item.bed || `Bed #${item.id ?? idx + 1}`}</h3>
              <p className="text-xs text-slate-500">{item.ward_name || item.ward || 'General Ward'}</p>
              {item.patient_name && (
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                  <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                  <span>{item.patient_name}</span>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
