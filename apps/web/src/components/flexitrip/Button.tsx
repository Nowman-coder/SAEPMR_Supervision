import React from 'react';
import Button, { ButtonProps as MuiButtonProps } from '@mui/material/Button';

interface ButtonProps extends Omit<MuiButtonProps, 'variant' | 'size'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'text';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

const FlexiButton: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth = false,
  sx = {},
  ...props
}) => {

  let muiVariant: MuiButtonProps['variant'] = 'contained';
  let color: MuiButtonProps['color'] = 'primary';
  let sizeSx = {};

  if (variant === 'primary') {
    muiVariant = 'contained';
    color = 'primary';
  } else if (variant === 'secondary') {
    muiVariant = 'outlined';
    color = 'secondary';
  } else if (variant === 'danger') {
    muiVariant = 'contained';
    color = 'error';
  } else if (variant === 'text') {
    muiVariant = 'text';
    color = 'inherit'; // Or primary/secondary based on context, but 'inherit' or specific color usually better
  }

  if (size === 'sm') {
    sizeSx = { py: 0.5, px: 2, fontSize: '0.875rem' };
  } else if (size === 'md') {
    sizeSx = { py: 1, px: 3, fontSize: '1rem' };
  } else if (size === 'lg') {
    sizeSx = { py: 1.5, px: 4, fontSize: '1.125rem' };
  }

  return (
    <Button
      variant={muiVariant}
      color={color}
      fullWidth={fullWidth}
      sx={{
        borderRadius: 3,
        textTransform: 'none',
        fontWeight: 600,
        boxShadow: variant === 'primary' || variant === 'danger' ? 2 : 0,
        ...sizeSx,
        ...sx
      }}
      {...props}
    >
      {children}
    </Button>
  );
};

export default FlexiButton;
