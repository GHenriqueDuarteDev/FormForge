import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as AeroGlassCard } from './AeroGlassCard.vue'

export const aeroGlassCardVariants = cva(
  [
    'relative isolate flex h-full min-h-fit flex-col items-center justify-center overflow-hidden rounded-lg border',
    'text-center text-white [text-shadow:0_1px_1px_rgba(0,0,0,0.65)]',
    'shadow-[0_2px_6px_rgba(0,0,0,0.28),0_6px_14px_-6px_rgba(0,0,0,0.32)]',
    'before:pointer-events-none before:absolute before:inset-x-px before:top-px before:z-0 before:h-[64%] before:rounded-t-[inherit]',
    'before:bg-[linear-gradient(to_bottom,rgba(255,255,255,0.13)_0%,rgba(255,255,255,0.05)_55%,rgba(255,255,255,0)_100%)]',
    'before:shadow-[inset_0_1px_0_rgba(255,255,255,0.24)]',
    'after:pointer-events-none after:absolute after:inset-px after:z-0 after:rounded-[inherit]',
    'after:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),inset_0_-1px_0_rgba(255,255,255,0.14)]',
    '[&>*]:relative [&>*]:z-10',
    '[&_.text-muted-foreground]:text-zinc-100',
  ].join(' '),
  {
    variants: {
      variant: {
        black: [
          'border-[#777777]',
          'bg-[linear-gradient(to_bottom,#4a4a4a_0%,#424242_22%,#363636_40%,#292929_50%,#202020_60%,#1d1d1d_78%,#252525_92%,#2b2b2b_100%)]',
        ].join(' '),
        teal: [
          'border-[#6aa8ad]',
          'bg-[linear-gradient(to_bottom,#327882_0%,#2c6d78_22%,#27606c_40%,#205461_50%,#194954_60%,#1a4b57_78%,#235c69_92%,#286572_100%)]',
        ].join(' '),
        orange: [
          'border-[#c49a6c]',
          'bg-[linear-gradient(to_bottom,#8f612c_0%,#865a29_22%,#7d5226_40%,#7c5022_50%,#6d461d_60%,#6a451d_78%,#7d5222_92%,#875a26_100%)]',
        ].join(' '),
        destructive: [
          'border-[#c47c7c]',
          'bg-[linear-gradient(to_bottom,#a64b4b_0%,#984343_22%,#873a3a_40%,#743131_50%,#642a2a_60%,#612929_78%,#733131_92%,#7e3636_100%)]',
        ].join(' '),
        success: [
          'border-[#7eb583]',
          'bg-[linear-gradient(to_bottom,#3d7342_0%,#396c3e_22%,#36643a_40%,#346139_50%,#2c522f_60%,#2a502d_78%,#336137_92%,#396b3e_100%)]',
        ].join(' '),
      },
    },
    defaultVariants: {
      variant: 'black',
    },
  },
)

export type AeroGlassCardVariants = VariantProps<typeof aeroGlassCardVariants>
