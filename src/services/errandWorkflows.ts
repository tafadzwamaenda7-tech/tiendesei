import type { TaskStatus } from '../types';

export interface WorkflowStep {
  key: string;
  label: string;
  desc: string;
  icon: string;
}

const WORKFLOW_STEP_META: Record<string, Omit<WorkflowStep, 'key'>> = {
  post: { label: 'Posted', desc: 'Your task is live on the job board', icon: 'send' },
  match: { label: 'Matched', desc: 'A tasker accepts your task', icon: 'people' },
  background_check: {
    label: 'Background Verified',
    desc: 'Tasker passes a background check',
    icon: 'shield-checkmark',
  },
  check_in: {
    label: 'Tasker Arrives',
    desc: 'Tasker checks in at your location',
    icon: 'location',
  },
  checklist: {
    label: 'Cleaning Checklist',
    desc: 'Tasker follows the cleaning checklist',
    icon: 'checkmark',
  },
  check_out: { label: 'Quality Check', desc: 'Review the completed work', icon: 'eye' },
  confirm: {
    label: 'Confirm & Pay',
    desc: 'Confirm to release payment from escrow',
    icon: 'checkmark-circle',
  },
  review: { label: 'Job Review', desc: 'Tasker reviews the job details', icon: 'document-text' },
  care: { label: 'Care Provided', desc: 'Tasker provides the care', icon: 'heart' },
  work: { label: 'Work Done', desc: 'Tasker completes the work', icon: 'hammer' },
  service: { label: 'Service', desc: 'Tasker performs the service', icon: 'sparkles' },
  shop: { label: 'Shopping', desc: 'Tasker shops for your items', icon: 'cart' },
  photo_proof: { label: 'Photo Proof', desc: 'Tasker sends photo receipts', icon: 'camera' },
  proof: { label: 'Proof of Delivery', desc: 'Tasker uploads delivery proof', icon: 'camera' },
  dropoff: { label: 'Dropoff', desc: 'Items delivered to the destination', icon: 'cube' },
  pickup: { label: 'Pickup', desc: 'Parcel collected from pickup point', icon: 'bicycle' },
  qr_scan: { label: 'QR Scan', desc: 'Tasker scans the parcel QR code', icon: 'qr-code' },
  transit: { label: 'In Transit', desc: 'Parcel is on the move', icon: 'navigate' },
  quote: { label: 'Quoted', desc: 'Tasker quotes a price for the job', icon: 'cash' },
  move: { label: 'Moving', desc: 'Tasker moves your items', icon: 'cube' },
  schedule: { label: 'Scheduled', desc: 'Appointment confirmed', icon: 'calendar' },
  session: { label: 'Session', desc: 'Session takes place', icon: 'school' },
  medication: {
    label: 'Medication Care',
    desc: 'Tasker manages medication reminders',
    icon: 'medkit',
  },
  garden: { label: 'Gardening', desc: 'Tasker tends to your garden', icon: 'leaf' },
  clean: { label: 'Cleaning Done', desc: 'Tasker completes the cleaning', icon: 'sparkles' },
  iron: { label: 'Ironing Done', desc: 'Tasker presses your garments', icon: 'shirt' },
  landscape: { label: 'Landscaping', desc: 'Tasker transforms your outdoor space', icon: 'flower' },
  laundry: { label: 'Laundry Done', desc: 'Tasker washes, dries and folds', icon: 'water' },
  walk: { label: 'Walks & Play', desc: 'Tasker walks and plays with your pets', icon: 'walk' },
  diagnose: { label: 'Diagnosis', desc: 'Tasker assesses the issue on site', icon: 'search' },
  fix: { label: 'Repairs Made', desc: 'Tasker completes the repair', icon: 'construct' },
  repair: { label: 'Repair Done', desc: 'Tasker restores your fixture', icon: 'hammer' },
};

const STATUS_LEVEL: Record<TaskStatus, number> = {
  posted: 0,
  accepted: 1,
  en_route: 2,
  checked_in: 3,
  in_progress: 3,
  completed: 99,
  cancelled: 99,
};

export function getWorkflowSteps(workflow: string[] | undefined): WorkflowStep[] {
  const tokens =
    workflow && workflow.length > 0
      ? workflow
      : ['post', 'match', 'check_in', 'check_out', 'confirm'];
  return tokens.map((token) => {
    const meta = WORKFLOW_STEP_META[token];
    return {
      key: token,
      label: meta?.label ?? token.replace(/_/g, ' '),
      desc: meta?.desc ?? '',
      icon: meta?.icon ?? 'checkmark',
    };
  });
}

export function getWorkflowIndex(status: TaskStatus, workflow: string[] | undefined): number {
  const steps = getWorkflowSteps(workflow);
  const level = STATUS_LEVEL[status] ?? 0;
  if (level >= steps.length) return steps.length - 1;
  return Math.max(0, Math.min(level, steps.length - 1));
}

export function getWorkflowTokens(workflow: string[] | undefined): string[] {
  return workflow && workflow.length > 0
    ? workflow
    : ['post', 'match', 'check_in', 'check_out', 'confirm'];
}
