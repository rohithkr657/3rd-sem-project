import React, { useState } from 'react';
import { Flag } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../ui/ToastContainer';
import { Modal } from '../ui/Modal';
import { Select, Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { getFriendlyError } from '../../utils/formatters';

const REASONS = [
  'Inaccurate or misleading information',
  'Inappropriate content or media',
  'Impersonation or fake profile',
  'Harassment or unsafe outreach',
  'Other safety concern',
];

export function ReportModal({ open, onClose, targetType, targetId, targetName }) {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in to submit a safety report.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { error: dbErr } = await supabase.from('safety_reports').insert({
        reporter_user_id: user.id,
        target_type: targetType,
        target_id: String(targetId),
        target_name: targetName || null,
        reason,
        details: details.trim() || null,
        status: 'open',
      });
      if (dbErr) throw dbErr;
      setDetails('');
      pushToast('success', 'Report submitted', 'Our administrator will review this shortly.');
      onClose?.();
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Report ${targetName || targetType}`}
      subtitle="Help keep FIELDLOG safe and trustworthy for athletes, coaches, and scouts."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
          {REASONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
        <Textarea
          label="Additional Details (Optional)"
          rows={4}
          placeholder="Describe what happened..."
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="accent" loading={loading} icon={Flag}>Submit Report</Button>
        </div>
      </form>
    </Modal>
  );
}
