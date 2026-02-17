import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'hover' | 'selected';
  noPadding?: boolean;
}

const FlexiCard: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  variant = 'default',
  noPadding = false
}) => {
  const baseStyles = "bg-bg-card rounded-2xl border border-border-default shadow-md transition-all duration-200";
  
  const variants = {
    default: "",
    hover: "hover:border-secondary hover:border-[2px] hover:shadow-lg hover:bg-bg-hover cursor-pointer",
    selected: "bg-[#F0F9FF] border-secondary border-[3px]",
  };

  const paddingClass = noPadding ? '' : 'p-6';

  return (
    <div className={`${baseStyles} ${variants[variant]} ${paddingClass} ${className}`}>
      {children}
    </div>
  );
};

export default FlexiCard;
