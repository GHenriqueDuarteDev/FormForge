import type { ChartConfig } from '.'
import type { Component } from 'vue'
import { isClient } from '@vueuse/core'
import { useId } from 'reka-ui'
import { h, render } from 'vue'

export type ChartTooltipPayload = Record<string, string | number | Date | undefined>

const cache = new Map<string, string>()

function serializeKey(key: Record<string, unknown> | null | undefined): string {
  if (key == null || typeof key !== 'object') {
    return String(key)
  }
  return JSON.stringify(key, Object.keys(key).sort())
}

function unwrapTooltipPayload(datum: unknown): ChartTooltipPayload {
  if (datum == null || typeof datum !== 'object') {
    return {}
  }

  if ('data' in datum) {
    const nested = (datum as { data: unknown }).data
    if (nested != null && typeof nested === 'object' && !Array.isArray(nested)) {
      return nested as ChartTooltipPayload
    }
  }

  return datum as ChartTooltipPayload
}

export function componentToString<P extends object>(
  config: ChartConfig,
  component: Component,
  props?: P,
) {
  if (!isClient)
    return

  const id = useId()

  // https://unovis.dev/docs/auxiliary/Crosshair#component-props
  return (datum: unknown, x: number | Date) => {
    const data = unwrapTooltipPayload(datum)
    const serializedKey = `${id}-${serializeKey(data)}`
    const cachedContent = cache.get(serializedKey)
    if (cachedContent)
      return cachedContent

    const vnode = h(component, { ...props, payload: data, config, x })
    const div = document.createElement('div')
    render(vnode, div)
    cache.set(serializedKey, div.innerHTML)
    return div.innerHTML
  }
}
