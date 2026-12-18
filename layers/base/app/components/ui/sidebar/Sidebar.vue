<script setup lang="ts">
import type { SidebarProps } from '.'
import { cn } from 'cn'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import SheetDescription from '@/components/ui/sheet/SheetDescription.vue'
import SheetHeader from '@/components/ui/sheet/SheetHeader.vue'
import SheetTitle from '@/components/ui/sheet/SheetTitle.vue'
import { SIDEBAR_WIDTH_MOBILE, useSidebar } from './utils'

defineOptions({
  inheritAttrs: false,
})

const props = withDefaults(defineProps<SidebarProps>(), {
  side: 'left',
  variant: 'floating',
  collapsible: 'offcanvas',
})

const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

const grainFilterId = useId()

const smokedGlassPanelClass = [
  'relative isolate flex h-full w-full flex-col overflow-hidden p-2',
  'border border-white/[0.10] bg-zinc-950/55 text-zinc-100',
  'shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_24px_60px_-20px_rgba(0,0,0,0.8),0_0_80px_-10px_rgba(80,140,200,0.12),inset_0_1px_0_rgba(255,255,255,0.10)]',
  'backdrop-blur-2xl',
  '[&>*:not(svg)]:relative [&>*:not(svg)]:z-[1]',

  // Header como card interno
  '[&_[data-sidebar=header]]:mx-0 [&_[data-sidebar=header]]:mb-2 [&_[data-sidebar=header]]:rounded-2xl',
  '[&_[data-sidebar=header]]:border [&_[data-sidebar=header]]:border-white/[0.08]',
  '[&_[data-sidebar=header]]:bg-white/[0.04]',
  '[&_[data-sidebar=header]]:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
  '[&_[data-sidebar=header]]:px-3 [&_[data-sidebar=header]]:py-3',

  // Gap entre tiles do menu
  '[&_[data-sidebar=menu]]:flex [&_[data-sidebar=menu]]:flex-col [&_[data-sidebar=menu]]:gap-2',
  '[&_[data-sidebar=content]]:px-0 [&_[data-sidebar=content]]:gap-2',

  // Tile inativo
  '[&_[data-sidebar=menu-button]]:h-11 [&_[data-sidebar=menu-button]]:rounded-xl',
  '[&_[data-sidebar=menu-button]]:border [&_[data-sidebar=menu-button]]:border-white/[0.07]',
  '[&_[data-sidebar=menu-button]]:bg-zinc-950/70 [&_[data-sidebar=menu-button]]:text-zinc-100',
  '[&_[data-sidebar=menu-button]]:shadow-[inset_0_1px_0_rgba(255,255,255,0.07)]',
  '[&_[data-sidebar=menu-button]]:hover:bg-zinc-900/80 [&_[data-sidebar=menu-button]]:hover:text-white',
  '[&_[data-sidebar=menu-button]]:hover:border-white/[0.12]',
  '[&_[data-sidebar=menu-button]]:before:hidden',

  // Tile ativo (tom azulado + highlight superior)
  '[&_[data-sidebar=menu-button][data-active=true]]:border-sky-400/25',
  '[&_[data-sidebar=menu-button][data-active=true]]:bg-gradient-to-b',
  '[&_[data-sidebar=menu-button][data-active=true]]:from-[#1a2a3a] [&_[data-sidebar=menu-button][data-active=true]]:to-[#0a0a0a]',
  '[&_[data-sidebar=menu-button][data-active=true]]:text-white',
  '[&_[data-sidebar=menu-button][data-active=true]]:shadow-[inset_0_1px_0_rgba(125,180,230,0.35),inset_0_-1px_0_rgba(0,0,0,0.45)]',
].join(' ')

const smokedGlassVars = {
  '--sidebar-foreground': 'oklch(0.96 0 0)',
  '--sidebar-accent': 'oklch(1 0 0 / 0.06)',
  '--sidebar-accent-foreground': 'oklch(0.98 0 0)',
  '--sidebar-border': 'oklch(1 0 0 / 0.10)',
  '--sidebar-ring': 'oklch(0.75 0.08 230)',
  '--sidebar-primary': 'oklch(0.72 0.10 230)',
  '--sidebar-primary-foreground': 'oklch(0.98 0 0)',
} as const
</script>

<template>
  <div
    v-if="collapsible === 'none'"
    data-slot="sidebar"
    :class="cn(smokedGlassPanelClass, 'w-(--sidebar-width)', props.class)"
    :style="smokedGlassVars"
    v-bind="$attrs"
  >
    <svg
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.045] mix-blend-overlay"
    >
      <filter :id="grainFilterId">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.85"
          numOctaves="3"
          stitchTiles="stitch"
        />
      </filter>
      <rect
        width="100%"
        height="100%"
        :filter="`url(#${grainFilterId})`"
      />
    </svg>
    <slot />
  </div>

  <Sheet
    v-else-if="isMobile"
    :open="openMobile"
    v-bind="$attrs"
    @update:open="setOpenMobile"
  >
    <SheetContent
      data-sidebar="sidebar"
      data-slot="sidebar"
      data-mobile="true"
      :side="side"
      :class="cn(smokedGlassPanelClass, 'w-(--sidebar-width) p-2 [&>button]:hidden')"
      :style="{
        '--sidebar-width': SIDEBAR_WIDTH_MOBILE,
        ...smokedGlassVars,
      }"
    >
      <SheetHeader class="sr-only">
        <SheetTitle>Sidebar</SheetTitle>
        <SheetDescription>Displays the mobile sidebar.</SheetDescription>
      </SheetHeader>
      <svg
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.045] mix-blend-overlay"
      >
        <filter :id="`${grainFilterId}-mobile`">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect
          width="100%"
          height="100%"
          :filter="`url(#${grainFilterId}-mobile)`"
        />
      </svg>
      <div class="relative z-[1] flex h-full w-full flex-col">
        <slot />
      </div>
    </SheetContent>
  </Sheet>

  <div
    v-else
    class="group peer text-zinc-100 hidden md:block"
    data-slot="sidebar"
    :data-state="state"
    :data-collapsible="state === 'collapsed' ? collapsible : ''"
    :data-variant="variant"
    :data-side="side"
  >
    <!-- This is what handles the sidebar gap on desktop  -->
    <div
      :class="
        cn(
          'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
          'group-data-[collapsible=offcanvas]:w-0',
          'group-data-[side=right]:rotate-180',
          variant === 'floating' || variant === 'inset'
            ? 'group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
            : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon)',
        )
      "
    />
    <div
      :class="
        cn(
          'fixed inset-y-0 z-40 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex',
          side === 'left'
            ? 'left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]'
            : 'right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]',
          variant === 'floating' || variant === 'inset'
            ? 'p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'
            : 'group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l',
          props.class,
        )
      "
      v-bind="$attrs"
    >
      <div
        data-sidebar="sidebar"
        :class="
          cn(
            smokedGlassPanelClass,
            variant === 'floating' || variant === 'inset' ? 'rounded-3xl' : '',
          )
        "
        :style="smokedGlassVars"
      >
        <svg
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-[0.045] mix-blend-overlay"
        >
          <filter :id="`${grainFilterId}-desktop`">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect
            width="100%"
            height="100%"
            :filter="`url(#${grainFilterId}-desktop)`"
          />
        </svg>
        <slot />
      </div>
    </div>
  </div>
</template>
