import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  [
    'relative isolate inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
    'backdrop-blur-xl backdrop-saturate-110',
    'before:pointer-events-none before:absolute before:inset-0 before:rounded-full',
    'before:bg-gradient-to-b before:from-white/[0.06] before:via-transparent before:to-transparent before:opacity-70',
    'after:pointer-events-none after:absolute after:inset-0 after:rounded-full',
    'after:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
    '[&>svg]:pointer-events-none [&>svg]:relative [&>svg]:z-[1] [&>svg]:size-3',
    '*:relative *:z-[1]',
    'transition-[color,box-shadow,background-color,border-color] duration-300 ease-out',
    'focus-visible:ring-2 focus-visible:ring-white/25',
    'aria-invalid:ring-destructive/20 aria-invalid:border-destructive',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'border-sky-400/10 text-slate-100',
          'bg-gradient-to-b from-slate-700/75 via-sky-950/80 to-slate-900/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          '[a&]:hover:border-sky-300/18 [a&]:hover:from-slate-600/80 [a&]:hover:via-sky-900/85 [a&]:hover:to-slate-900/95',
        ].join(' '),
        secondary: [
          'border-white/[0.05] text-zinc-200',
          'bg-zinc-800/55',
          'shadow-[0_4px_12px_-2px_rgba(0,0,0,0.4)]',
          '[a&]:hover:border-white/10 [a&]:hover:bg-zinc-700/65 [a&]:hover:text-white',
        ].join(' '),
        destructive: [
          'border-rose-400/10 text-rose-100/95',
          'bg-gradient-to-b from-rose-950/75 via-red-950/85 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          '[a&]:hover:border-rose-400/18 [a&]:hover:from-rose-900/80 [a&]:hover:via-red-950/90 [a&]:hover:to-zinc-950/95',
        ].join(' '),
        outline: [
          'border-white/[0.06] text-zinc-200',
          'bg-zinc-950/45',
          'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45)]',
          '[a&]:hover:border-white/12 [a&]:hover:bg-zinc-900/60 [a&]:hover:text-white',
        ].join(' '),
        online: [
          'border-green-400/15 text-green-100',
          'bg-gradient-to-b from-green-900/75 via-green-950/85 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          '[&>[data-slot=badge-led]]:bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.95)_0_14%,transparent_30%),radial-gradient(circle,#86efac_0_48%,#22c55e_58%,#15803d_64%,transparent_66%)]',
          '[&>[data-slot=badge-led]]:shadow-[0_0_6px_1px_rgba(74,222,128,0.65)]',
        ].join(' '),
        offline: [
          'border-rose-400/15 text-rose-100',
          'bg-gradient-to-b from-rose-950/75 via-red-950/85 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          '[&>[data-slot=badge-led]]:bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.95)_0_14%,transparent_30%),radial-gradient(circle,#fca5a5_0_48%,#ef4444_58%,#b91c1c_64%,transparent_66%)]',
          '[&>[data-slot=badge-led]]:shadow-[0_0_6px_1px_rgba(248,113,113,0.65)]',
        ].join(' '),
        draft: [
          'border-amber-300/15 text-amber-100',
          'bg-gradient-to-b from-amber-900/70 via-amber-950/82 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          '[&>[data-slot=badge-led]]:bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.95)_0_14%,transparent_30%),radial-gradient(circle,#fde68a_0_48%,#e8b84a_58%,#a16207_64%,transparent_66%)]',
          '[&>[data-slot=badge-led]]:shadow-[0_0_6px_1px_rgba(232,184,74,0.6)]',
        ].join(' '),
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)
export type BadgeVariants = VariantProps<typeof badgeVariants>
