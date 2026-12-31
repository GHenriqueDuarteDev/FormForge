import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  [
    'relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-md font-medium tracking-[-0.01em] whitespace-nowrap select-none cursor-pointer',
    'transition-colors duration-300 ease-out',
    'active:opacity-85',
    'outline-none focus-visible:ring-2 focus-visible:ring-white/25 disabled:pointer-events-none disabled:opacity-35',
    'backdrop-blur-xl backdrop-saturate-110',
    'before:pointer-events-none before:absolute before:inset-0 before:rounded-md',
    'before:bg-gradient-to-b before:from-white/[0.06] before:via-transparent before:to-transparent before:opacity-70 before:transition-opacity before:duration-300',
    'after:pointer-events-none after:absolute after:inset-0 after:rounded-md',
    'after:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=\'size-\'])]:size-4',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'border border-sky-400/10 text-slate-100',
          'bg-gradient-to-b from-slate-700/75 via-sky-950/80 to-slate-900/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          'hover:border-sky-300/18 hover:from-slate-600/80 hover:via-sky-900/85 hover:to-slate-900/95',
          'data-[state=open]:border-sky-300/18 data-[state=open]:from-slate-600/80 data-[state=open]:via-sky-900/85 data-[state=open]:to-slate-900/95',
        ].join(' '),
        primary: [
          'border border-green-400/15 text-green-100',
          'bg-gradient-to-b from-green-900/75 via-green-950/85 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          'hover:border-green-400/25 hover:from-green-800/80 hover:via-green-950/90 hover:to-zinc-950/95',
          'data-[state=open]:border-green-400/25 data-[state=open]:from-green-800/80 data-[state=open]:via-green-950/90 data-[state=open]:to-zinc-950/95',
        ].join(' '),
        destructive: [
          'border border-rose-400/10 text-rose-100/95',
          'bg-gradient-to-b from-rose-950/75 via-red-950/85 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          'hover:border-rose-400/18 hover:from-rose-900/80 hover:via-red-950/90 hover:to-zinc-950/95',
          'data-[state=open]:border-rose-400/18 data-[state=open]:from-rose-900/80 data-[state=open]:via-red-950/90 data-[state=open]:to-zinc-950/95',
        ].join(' '),
        outline: [
          'border border-white/[0.06] text-zinc-200',
          'bg-zinc-950/45',
          'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45)]',
          'hover:border-white/12 hover:bg-zinc-900/60 hover:text-white',
          'data-[state=open]:border-white/12 data-[state=open]:bg-zinc-900/60 data-[state=open]:text-white',
        ].join(' '),
        secondary: [
          'border border-white/[0.05] text-zinc-200',
          'bg-zinc-800/55',
          'shadow-[0_4px_12px_-2px_rgba(0,0,0,0.4)]',
          'hover:border-white/10 hover:bg-zinc-700/65 hover:text-white',
          'data-[state=open]:border-white/10 data-[state=open]:bg-zinc-700/65 data-[state=open]:text-white',
        ].join(' '),
        ghost: [
          'border border-transparent text-zinc-400',
          'backdrop-blur-none before:opacity-0 after:opacity-0',
          'hover:border-white/[0.06] hover:bg-white/[0.06] hover:text-zinc-100 hover:backdrop-blur-md hover:before:opacity-60 hover:after:opacity-60',
          'data-[state=open]:border-white/[0.06] data-[state=open]:bg-white/[0.06] data-[state=open]:text-zinc-100 data-[state=open]:backdrop-blur-md data-[state=open]:before:opacity-60 data-[state=open]:after:opacity-60',
        ].join(' '),
        link: [
          'border-none bg-transparent shadow-none backdrop-blur-none before:hidden after:hidden',
          'text-slate-300 underline-offset-4 hover:text-white hover:underline',
          'data-[state=open]:text-white',
        ].join(' '),
      },
      size: {
        'default': 'h-11 px-4 py-2 text-sm has-[>svg]:px-3.5',
        'xs': 'h-7 gap-1 rounded px-2.5 text-xs before:rounded after:rounded has-[>svg]:px-2 [&_svg:not([class*=\'size-\'])]:size-3',
        'sm': 'h-9 gap-1.5 rounded px-3 text-xs before:rounded after:rounded has-[>svg]:px-2.5',
        'lg': 'h-11 rounded-lg px-6 text-sm before:rounded-lg after:rounded-lg has-[>svg]:px-4.5 [&_svg:not([class*=\'size-\'])]:size-4.5',
        'icon': 'size-11',
        'icon-xs':
          'size-7 rounded before:rounded after:rounded [&_svg:not([class*=\'size-\'])]:size-3',
        'icon-sm': 'size-9 rounded before:rounded after:rounded',
        'icon-lg':
          'size-11 rounded-lg before:rounded-lg after:rounded-lg [&_svg:not([class*=\'size-\'])]:size-4.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
