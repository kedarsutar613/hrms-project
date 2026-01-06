import React from 'react';
import { Box, Button } from '@mui/material';

/**
 * Reusable StepperButtons component for consistent navigation across all tabs
 * Provides unified button layout with right alignment using flexbox
 */
const StepperButtons = ({
  onPrevious,
  onNext,
  onSubmit,
  canGoPrevious = true,
  canGoNext = true,
  isLastStep = false,
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 1,
        mt: 3,
      }}
    >
      {/* Back Button */}
      {canGoPrevious && (
        <Button
          onClick={onPrevious}
          variant="outlined"
        >
          Back
        </Button>
      )}

      {/* Next or Submit Button */}
      {isLastStep ? (
        <Button
          variant="contained"
          color="primary"
          onClick={onSubmit}
        >
          Submit
        </Button>
      ) : (
        canGoNext && (
          <Button
            variant="contained"
            onClick={onNext}
          >
            Next
          </Button>
        )
      )}
    </Box>
  );
};

export default StepperButtons;
