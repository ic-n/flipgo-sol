import { clsx } from 'clsx';
import React from 'react';
import type { BadgeVariant, ButtonSize, ButtonVariant } from './demo/types';

interface BadgeProps {
    children: React.ReactNode;
    variant?: BadgeVariant;
    className?: string;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    variant?: ButtonVariant;
    size?: ButtonSize;
}

interface CardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
}

export const Badge = ({
    children,
    variant = 'neutral',
    className = '',
}: BadgeProps) => {
    const variants = {
        primary: 'badge-primary',
        success: 'badge-success',
        danger: 'badge-danger',
        warning: 'badge-warning',
        neutral: 'badge-neutral',
        live: 'badge-live',
    };
    return (
        <span className={clsx('badge', variants[variant], className)}>
            {children}
        </span>
    );
};

export const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}: ButtonProps) => {
    const variants = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        outline: 'btn-outline',
        danger: 'btn-danger',
        success: 'btn-success',
        ghost: 'btn-ghost',
    };
    const sizes = {
        sm: 'btn-sm',
        md: 'btn-md',
        lg: 'btn-lg',
    };
    return (
        <button
            className={clsx('btn', variants[variant], sizes[size], className)}
            {...props}
        >
            {children}
        </button>
    );
};

export const Card = ({ children, className = '', onClick }: CardProps) => (
    <div className={clsx('card', className)} onClick={onClick}>{children}</div>
);
