import type { ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
};

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'primary'
          ? 'bg-slate-950 text-white hover:bg-slate-700'
          : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
        className,
      )}
      {...props}
    />
  );
}
