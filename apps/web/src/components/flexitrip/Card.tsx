import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { SxProps, Theme } from '@mui/material/styles';

interface CardProps {
  children: React.ReactNode;
  className?: string; // Kept for compatibility but ignored or handled if possible
  variant?: 'default' | 'hover' | 'selected';
  noPadding?: boolean;
  sx?: SxProps<Theme>;
}

const FlexiCard: React.FC<CardProps> = ({
  children,
  variant = 'default',
  noPadding = false,
  sx = {}
}) => {

  let variantSx: SxProps<Theme> = {};

  if (variant === 'hover') {
    variantSx = {
      cursor: 'pointer',
      ':hover': {
        borderColor: 'secondary.main',
        boxShadow: 4,
      }
    };
  } else if (variant === 'selected') {
    variantSx = {
      bgcolor: 'action.selected',
      borderColor: 'secondary.main',
      borderWidth: 2,
      borderStyle: 'solid'
    };
  }

  return (
    <Card
      variant="outlined" // Default to outlined to match the border look or 'elevation'
      sx={{
        height: '100%',
        borderRadius: 3,
        borderColor: 'divider',
        ...variantSx,
        ...sx
      }}
    >
      {noPadding ? (
        children
      ) : (
        <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
          {children}
        </CardContent>
      )}
    </Card>
  );
};

export default FlexiCard;
