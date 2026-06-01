import React, { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, limit, orderBy } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Check, X, ShieldAlert } from 'lucide-react';
import { useToast } from '../ui/Toast';

// Hardcoded Super Admins
const ADMIN_EMAILS = ['azamaperdeev05@gmail.com', 'admin@restoflow.com'];

interface UpgradeRequest {
  id: string; // subscription id / restaurant id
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
      
      const q = query(
        collection(db, 'subscriptions'),
        orderBy('upgradeRequestedAt', 'desc')
      );
      const subSnap = await getDocs(q);

      const pendingDocs = subSnap.docs.filter(doc => {
        const data = doc.data();
        return data.requestedPlanCode && !data.approvedAt;
      });

      const formatted = await Promise.all(pendingDocs.map(async (docSnap) => {
        const subData = docSnap.data();
        const restaurantId = docSnap.id;
        const planId = subData.planId;

        // Fetch Restaurant details
        const restDocRef = doc(db, 'restaurants', restaurantId);
        const restSnap = await getDoc(restDocRef);
        const restData = restSnap.exists() ? restSnap.data() : { name: 'Unknown Restaurant', slug: '' };

        // Fetch current Plan details
        let planName = 'Free Start';
        if (planId) {
          const planDocRef = doc(db, 'subscription_plans', planId);
          const planSnap = await getDoc(planDocRef);
          if (planSnap.exists()) {
            planName = planSnap.data().name || 'Free Start';
          }
        }

        return {
          id: docSnap.id,
          restaurant: {
            name: restData.name || 'Unknown Restaurant',
            slug: restData.slug || ''
          },
          plan: {
            name: planName
          },
          requested_plan_code: subData.requestedPlanCode,
          upgrade_requested_at: subData.upgradeRequestedAt
        };
      }));

      setRequests(formatted);
    } catch (err: any) {
      console.error('Fetch error:', err);
      showToast('Failed to fetch requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchRequests();
  }, [isAdmin]);

  const handleApprove = async (subId: string, requestedCode: string) => {
    try {
      // 1. Query Plan ID for the requested code
      const planQuery = query(collection(db, 'subscription_plans'), where('code', '==', requestedCode), limit(1));
      const planSnap = await getDocs(planQuery);
      if (planSnap.empty) throw new Error("Plan not found");
      const planId = planSnap.docs[0].id;

      // 2. Update Subscription document (subId is restaurantId)
      await updateDoc(doc(db, 'subscriptions', subId), {
        planId: planId,
        requestedPlanCode: null,
        approvedAt: new Date().toISOString(),
        approvedBy: user!.id,
        status: 'active',
        updatedAt: new Date().toISOString()
      });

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
