import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium motion-safe:transition-[background-color,border-color,color,transform] motion-safe:hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-ink hover:bg-primary/90',
        primary: 'bg-primary text-ink hover:bg-primary/90',
        secondary: 'bg-foreground text-canvas hover:bg-primary',
        outline: 'border border-border bg-transparent text-foreground hover:border-primary hover:text-primary',
        ghost: 'bg-transparent text-foreground/75 hover:bg-foreground/5 hover:text-primary',
        link: 'text-primary underline-offset-4 hover:underline',
        destructive: 'bg-[#DC2626] text-[#FFFFFF] hover:bg-[#B91C1C]',
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button';

  return <Component data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
