import { PipelineStage, JobPriority } from '../types';
import { colors } from '../theme';

/**
 * Format currency amount to GBP (£).
 */
export function formatCurrency(amount?: number | null): string {
  if (amount === undefined || amount === null || isNaN(amount)) return '£0.00';
  return `£${amount.toFixed(2)}`;
}

/**
 * Format date string to friendly readable format (e.g., "19 Aug 2026").
 */
export function formatDate(dateString?: string | null): string {
  if (!dateString) return 'Unscheduled';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

/**
 * Get color scheme for a pipeline stage badge.
 */
export function getStageBadgeColors(stage: PipelineStage): { bg: string; text: string; border: string } {
  switch (stage) {
    case 'Quotes':
      return { bg: '#ecfeff', text: '#0891b2', border: '#a5f3fc' };
    case 'READY_TO_QUOTE':
    case 'Ready to Quote':
      return { bg: '#f5f3ff', text: '#7c3aed', border: '#ddd6fe' };
    case 'Completed Quotes':
      return { bg: colors.successLight, text: colors.successDark, border: '#a7f3d0' };
    case 'Jobs Waiting Booking':
      return { bg: colors.warningLight, text: colors.warningDark, border: '#fde68a' };
    case 'Jobs':
      return { bg: colors.accentLight, text: colors.accentDark, border: '#bae6fd' };
    case 'Completed Jobs':
      return { bg: colors.purpleLight, text: colors.purpleDark, border: '#ddd6fe' };
    case 'Invoiced':
    case 'Invoice':
      return { bg: '#ffe4e6', text: '#be123c', border: '#fecdd3' };
    default:
      return { bg: colors.surfaceSubtle, text: colors.textSecondary, border: colors.border };
  }
}

/**
 * Get color scheme for a job priority badge.
 */
export function getPriorityBadgeColors(priority: JobPriority): { bg: string; text: string; border: string } {
  switch (priority) {
    case 'URGENT':
      return { bg: '#fee2e2', text: '#b91c1c', border: '#fca5a5' };
    case 'HIGH':
      return { bg: '#ffedd5', text: '#c2410c', border: '#fed7aa' };
    case 'NORMAL':
      return { bg: '#f1f5f9', text: '#334155', border: '#cbd5e1' };
    case 'LOW':
      return { bg: '#f8fafc', text: '#64748b', border: '#e2e8f0' };
    default:
      return { bg: '#f1f5f9', text: '#334155', border: '#cbd5e1' };
  }
}
