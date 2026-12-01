'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, CheckCircle, Clock, Truck, Package, MapPin, Copy, Check, ExternalLink } from 'lucide-react';

import { API_BASE } from '@/constants';
import { fetchWithAuth } from '@/lib/api-client';
import { toast } from '@/components/ui/toast';

export default function TrackOrderPage() {
  const params = useParams();
  const cleanId = (params.id as string || '').replace('#', '');
  
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [trackingInfo, setTrackingInfo] = useState<any>({
    carrier: 'FCISeller Logistics',
    trackingNumber: 'Pending',
    status: 'PROCESSING',
    trackingUrl: null,
    steps: [
      { id: 1, label: 'Order Placed', time: '', detail: 'Received & verified', done: true },
      { id: 2, label: 'Packed', time: '', detail: 'Quality check completed', done: false },
      { id: 3, label: 'In Transit', time: '', detail: 'Courier in transit', done: false },
      { id: 4, label: 'Out for Delivery', time: '', detail: 'Delivery agent will be assigned', done: false },
      { id: 5, label: 'Delivered', time: '', detail: 'Estimated delivery', done: false },
    ]
  });

  useEffect(() => {
    async function getTracking() {
      setLoading(true);
      try {
        const res = await fetchWithAuth(`${API_BASE}/api/v1/web/shipping/track/${cleanId}`);
        const json = await res.json();
        
        if (res.ok && json.data) {
          const data = json.data;
          const activities = data.activities || [];
          const steps = activities.map((act: any, idx: number) => ({
            id: idx,
            label: act.activity || 'Status Update',
            time: act.date || '',
            detail: act.location || 'Status updated',
            done: true
          }));

          setTrackingInfo({
            carrier: data.courierName || 'Logistics Partner',
            trackingNumber: data.awbNumber || 'Pending',
            status: data.status || 'SHIPPED',
            trackingUrl: data.trackingUrl || null,
            steps: steps.length > 0 ? steps : [
              { id: 0, label: 'Order Confirmed', time: '', detail: 'Order is being processed', done: true }
            ]
          });
        }
      } catch (err) {
        console.error('Failed to load tracking data:', err);
      } finally {
        setLoading(false);
      }
    }

    if (cleanId) {
      getTracking();
    }
  }, [cleanId]);

  const handleCopy = () => {
    if (!trackingInfo.trackingNumber || trackingInfo.trackingNumber === 'Pending') return;
    navigator.clipboard.writeText(trackingInfo.trackingNumber);
    setCopied(true);
    toast.success('AWB copied');
    setTimeout(() => setCopied(false), 2000);
  };

  const doneSteps = trackingInfo.steps.filter((s: any) => s.done).length;
  const progressPct = Math.min(100, Math.round((doneSteps / Math.max(1, trackingInfo.steps.length)) * 100));

  return (
    <div className="min-h-screen pb-12 font-sans">
      {/* Header */}
      <div>
        <div className="max-w-2xl mx-auto px-4 pt-6 sm:pt-10 pb-2 flex items-center gap-3">
          <Link href="/profile" aria-label="Back"
            className="w-11 h-11 shrink-0 rounded-full bg-white dark:bg-gray-800 border-2 border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-200 hover:border-brand-200 flex items-center justify-center transition-colors cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-heading font-semibold text-3xl text-foreground">Track Order</h1>
            <p className="text-sm font-semibold text-muted-foreground">#{cleanId}</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Tracking number card */}
        <div className="bg-white dark:bg-gray-800 rounded-[2rem] border-2 border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                <Truck className="w-5 h-5 text-brand-600" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Courier Partner</p>
                <p className="text-sm font-bold text-foreground">{trackingInfo.carrier}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">AWB / Tracking Number</p>
              <div className="flex items-center gap-1.5 justify-end">
                {trackingInfo.trackingUrl ? (
                  <a
                    href={trackingInfo.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-brand-600 hover:underline flex items-center gap-1 font-mono"
                  >
                    {trackingInfo.trackingNumber}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <p className="text-sm font-bold text-foreground font-mono">{trackingInfo.trackingNumber}</p>
                )}
                {trackingInfo.trackingNumber !== 'Pending' && (
                  <button onClick={handleCopy} className="text-muted-foreground hover:text-brand-600 transition-colors cursor-pointer ml-1">
                    {copied ? <Check className="w-3.5 h-3.5 text-mint-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-semibold text-muted-foreground">{doneSteps} of {trackingInfo.steps.length} steps complete</span>
              <span className="text-xs font-bold text-brand-600">{progressPct}%</span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-600 to-brand-500 rounded-full transition-all duration-1000"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Timeline steps card */}
        <div className="bg-white dark:bg-gray-800 rounded-[2rem] border-2 border-gray-100 dark:border-gray-700 p-5 space-y-6">
          <h2 className="font-heading font-semibold text-lg text-foreground">Shipment Journey</h2>
          
          <div className="relative pl-6 border-l-2 border-border space-y-6 ml-2.5">
            {trackingInfo.steps.map((step: any, index: number) => {
              return (
                <div key={step.id || index} className="relative">
                  {/* Step Dot */}
                  <span className={`absolute -left-[31px] top-0.5 w-4.5 h-4.5 rounded-full border-2 bg-white flex items-center justify-center transition-colors ${
                    step.done ? 'border-brand-600 bg-brand-600' : 'border-[#CBD5E1]'
                  }`}>
                    {step.done && <Check className="w-2.5 h-2.5 text-white" />}
                  </span>

                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-xs font-bold ${step.done ? 'text-foreground' : 'text-muted-foreground'}`}>{step.label}</h4>
                      <span className="text-xs font-semibold text-gray-400">{step.time}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
