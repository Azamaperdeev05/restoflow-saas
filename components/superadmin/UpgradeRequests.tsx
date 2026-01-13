import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Check, X, ShieldAlert } from 'lucide-react';
import { useToast } from '../ui/Toast';

// Hardcoded Super Admins
const ADMIN_EMAILS = ['azamaperdeev05@gmail.com', 'admin@restoflow.com'];

interface UpgradeRequest {
  id: string; // subscription id
  restaurant: {
    name: string;
    slug: string;
  };
  plan: {
    name: string; // current plan
  };
  requested_plan_code: string;
  upgrade_requested_at: string;
}

export const UpgradeRequests: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<UpgradeRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const isAdmin = user && user.email && ADMIN_EMAILS.includes(user.email);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      // Note: This query requires an RLS policy allowing the admin to Select ALL subscriptions
      const { data, error } = await supabase
        .from('subscriptions')
        .select(`
          id,
          requested_plan_code,
          upgrade_requested_at,
          restaurant:restaurant_id (name, slug),
          plan:plan_id (name)
        `)
        .not('requested_plan_code', 'is', null)
        .is('approved_at', null)
        .order('upgrade_requested_at', { ascending: false });

      if (error) throw error;
      
      // Transform data safely
      const formatted = (data || []).map(d => ({
        id: d.id,
        restaurant: d.restaurant as any,
        plan: d.plan as any,
        requested_plan_code: d.requested_plan_code,
        upgrade_requested_at: d.upgrade_requested_at
      }));

      setRequests(formatted);
    } catch (err: any) {
      console.error('Fetch error:', err);
      // showToast('Failed to fetch requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchRequests();
  }, [isAdmin]);

  const handleApprove = async (subId: string, requestedCode: string) => {
    try {
      // 1. Get Plan ID for the requested code
      const { data: planData, error: planError } = await supabase
        .from('subscription_plans')
        .select('id')
        .eq('code', requestedCode)
        .single();
        
      if (planError) throw planError;

      // 2. Update Subscription
      const { error: updateError } = await supabase
        .from('subscriptions')
        .update({
          plan_id: planData.id,
          requested_plan_code: null,
          approved_at: new Date().toISOString(),
          approved_by: user!.id,
          status: 'active'
        })
        .eq('id', subId);

      if (updateError) throw updateError;

      showToast('Upgrade approved successfully!', 'success');
      setRequests(current => current.filter(r => r.id !== subId));

    } catch (err: any) {
      console.error('Approve error:', err);
      showToast('Failed to approve upgrade', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-xl">
        <ShieldAlert className="mx-auto w-12 h-12 mb-4" />
        <h3 className="text-lg font-bold">Access Denied</h3>
        <p>This area is restricted to platform administrators only.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <h3 className="font-bold text-gray-800">Pending Upgrade Requests</h3>
        <Button variant="ghost" size="sm" onClick={fetchRequests}>Refresh</Button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-400">Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          <Check className="mx-auto w-12 h-12 text-green-200 mb-2" />
          No pending upgrades
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {requests.map((req) => (
            <div key={req.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50 transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-lg text-gray-900">{req.restaurant.name}</span>
                  <span className="text-xs text-gray-400">Waiting since {new Date(req.upgrade_requested_at).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-gray-500">Current: <b>{req.plan.name}</b></span>
                  <span className="text-gray-300">→</span>
                  <span className="text-orange-600 font-bold uppercase bg-orange-50 px-2 py-0.5 rounded border border-orange-100">
                     Requesting: {req.requested_plan_code}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Button 
                  size="sm" 
                  onClick={() => handleApprove(req.id, req.requested_plan_code)}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Approve Upgrade
                </Button>
                <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700">
                  Dismiss
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
