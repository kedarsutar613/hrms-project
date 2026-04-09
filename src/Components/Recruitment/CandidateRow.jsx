import React from 'react';
import { TableRow, TableCell, IconButton, Box, Typography, Tooltip } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DescriptionIcon from '@mui/icons-material/Description';
import StatusChip from './StatusChip';

export default function CandidateRow({ candidate, onView, showJob = false }) {
  return (
    <TableRow hover sx={{ cursor: 'pointer' }} onClick={() => onView?.(candidate)}>
      <TableCell>
        <Typography variant="body2" fontWeight={600}>{candidate.name}</Typography>
        <Typography variant="caption" color="text.secondary">{candidate.email}</Typography>
      </TableCell>
      <TableCell>{candidate.phone}</TableCell>
      {showJob && (
        <TableCell>
          <Typography variant="body2">
            {candidate.jobOpening?.title || '—'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            JOB-{candidate.jobOpening?.jobId || '—'}
          </Typography>
        </TableCell>
      )}
      <TableCell>
        <StatusChip status={candidate.status} />
      </TableCell>
      <TableCell>
        {candidate.currentRoundOrder > 0 ? `Round ${candidate.currentRoundOrder}` : '—'}
      </TableCell>
      <TableCell>
        {candidate.currentAssignedInterviewers?.length > 0
          ? candidate.currentAssignedInterviewers.map(i =>
              `${i.firstName || ''} ${i.lastName || ''}`
            ).join(', ')
          : '—'}
      </TableCell>
      <TableCell>
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {candidate.resumeLink && (
            <Tooltip title="View Resume">
              <IconButton
                size="small"
                href={candidate.resumeLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
              >
                <DescriptionIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="View Details">
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); onView?.(candidate); }}>
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </TableCell>
    </TableRow>
  );
}
