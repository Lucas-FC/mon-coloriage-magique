
import React from 'react';

interface ButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'accent' | 'outline';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  children, 
  variant = 'primary', 
  className = '', 
  disabled = false,
  type = 'button'
}) => {
  const baseStyles = "px-6 py-3 rounded-full font-bold text-lg transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-500 border-b-4 border-blue-800",
    secondary: "bg-indigo-600 text-white hover:bg-indigo-500 border-b-4 border-indigo-800",
    accent: "bg-rose-500 text-white hover:bg-rose-400 border-b-4 border-rose-700",
    outline: "bg-white text-slate-800 border-2 border-slate-200 hover:bg-slate-50"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
