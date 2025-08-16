import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { Button } from './Button';
import { cn } from '../../lib/utils';

const toastVariants = {
  default: {
    bg: 'bg-background',
    border: 'border-border',
    text: 'text-foreground',
    icon: Info,
    iconColor: 'text-primary'
  },
  destructive: {
    bg: 'bg-destructive/10',
    border: 'border-destructive/50',
    text: 'text-destructive',
    icon: AlertCircle,
    iconColor: 'text-destructive'
  },
  success: {
    bg: 'bg-green-50 dark:bg-green-950/30',
    border: 'border-green-200 dark:border-green-800',
    text: 'text-green-900 dark:text-green-100',
    icon: CheckCircle,
    iconColor: 'text-green-600 dark:text-green-400'
  }
};

function ToastItem({ toast, onRemove }) {
  const variant = toastVariants[toast.variant] || toastVariants.default;
  const Icon = variant.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -50, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'relative flex w-full items-center space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg',
        variant.bg,
        variant.border
      )}
    >
      <Icon className={cn('h-4 w-4', variant.iconColor)} />
      <div className="grid gap-1">
        {toast.title && (
          <div className={cn('text-sm font-semibold', variant.text)}>
            {toast.title}
          </div>
        )}
        {toast.description && (
          <div className={cn('text-sm opacity-90', variant.text)}>
            {toast.description}
          </div>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 h-6 w-6 rounded-md p-0 hover:bg-background/20"
        onClick={() => onRemove(toast.id)}
      >
        <X className="h-3 w-3" />
      </Button>
    </motion.div>
  );
}

export function Toaster() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:top-auto sm:right-0 sm:flex-col md:max-w-[420px]">
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onRemove={removeToast}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}