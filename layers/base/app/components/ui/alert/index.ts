import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Alert } from './Alert.vue'
export { default as AlertDescription } from './AlertDescription.vue'
export { default as AlertTitle } from './AlertTitle.vue'

export const alertVariants = cva(
  [
    'relative isolate grid w-full items-start gap-y-0.5 overflow-hidden rounded-lg border px-4 py-3 text-sm',
    'grid-cols-[0_1fr] has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3',
    'backdrop-blur-xl backdrop-saturate-110',
    'before:pointer-events-none before:absolute before:inset-0 before:rounded-lg',
    'before:bg-gradient-to-b before:from-white/[0.06] before:via-transparent before:to-transparent before:opacity-70',
    'after:pointer-events-none after:absolute after:inset-0 after:rounded-lg',
    'after:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.08),inset_0_-1px_0.5px_rgba(0,0,0,0.35)]',
    '[&>svg]:relative [&>svg]:z-[1] [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current',
    '*:relative *:z-[1]',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'border-white/[0.06] text-zinc-100',
          'bg-zinc-950/45',
          'shadow-[0_4px_14px_-2px_rgba(0,0,0,0.45)]',
          '[&>svg]:text-zinc-300',
          '*:data-[slot=alert-description]:text-zinc-400',
        ].join(' '),
        destructive: [
          'border-rose-400/10 text-rose-100/95',
          'bg-gradient-to-b from-rose-950/75 via-red-950/85 to-zinc-950/90',
          'shadow-[0_4px_16px_-2px_rgba(0,0,0,0.55),0_1px_2px_rgba(0,0,0,0.4)]',
          '[&>svg]:text-rose-200/90',
          '*:data-[slot=alert-description]:text-rose-100/70',
        ].join(' '),
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export type AlertVariants = VariantProps<typeof alertVariants>
