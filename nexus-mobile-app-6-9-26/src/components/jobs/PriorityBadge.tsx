import React from 'react';
import { JobPriority, PipelineStage } from '../../types';
import { Badge } from '../common/Badge';
import { getPriorityBadgeColors, getStageBadgeColors } from '../../utils/formatters';

export const PriorityBadge: React.FC<{ priority?: JobPriority; size?: 'sm' | 'md' }> = ({
  priority,
  size = 'md',
}) => {
  if (!priority) return null;
  const c = getPriorityBadgeColors(priority);
  return (
    <Badge
      label={priority}
      bgColor={c.bg}
      textColor={c.text}
      borderColor={c.border}
      size={size}
    />
  );
};

export const StageBadge: React.FC<{ stage: PipelineStage; size?: 'sm' | 'md' }> = ({
  stage,
  size = 'md',
}) => {
  const c = getStageBadgeColors(stage);
  return (
    <Badge
      label={stage}
      bgColor={c.bg}
      textColor={c.text}
      borderColor={c.border}
      size={size}
    />
  );
};
