import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'text';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  fullWidth?: boolean;
}

const FlexiButton: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  size = 'md', 
  children, 
  className = '', 
  fullWidth = false,
  disabled,
  ...props 
}) => {
  const baseStyles = "font-semibold transition-all duration-200 flex items-center justify-center rounded-xl focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2";
  
  const variants = {
    primary: `bg-primary text-white shadow-button hover:bg-primary-hover active:bg-primary-active ${disabled ? 'opacity-50 bg-[#A0D4C1] shadow-none cursor-not-allowed' : ''}`,
    secondary: `bg-transparent border-2 border-secondary text-secondary hover:bg-secondary hover:text-white active:bg-secondary-hover ${disabled ? 'border-[#B8D9E8] text-[#B8D9E8] cursor-not-allowed hover:bg-transparent' : ''}`,
    danger: `bg-alert-error text-white shadow-button hover:bg-red-600 active:bg-red-700 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
    text: `bg-transparent text-secondary hover:text-secondary-hover active:text-[#4aa5d9] ${disabled ? 'text-gray-300 cursor-not-allowed' : ''}`,
  };

  const sizes = {
    sm: "px-5 py-2 text-sm",
    md: "px-8 py-3.5 text-base",
    lg: "px-10 py-4 text-lg",
  };

  // Adjust padding for secondary due to border
  const secondarySizes = {
    sm: "px-[18px] py-[6px] text-sm",
    md: "px-[30px] py-[12px] text-base",
    lg: "px-[38px] py-[14px] text-lg",
  };

  const currentSize = variant === 'secondary' ? secondarySizes[size] : sizes[size];
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${currentSize} ${widthClass} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default FlexiButton;
