/**
 * Hosticon compat layer（dsh 0.1.5 ↔ 0.1.7+）。
 *
 * namingContractchangedOnce：
 *   - dsh 0.1.5（contains 0.1.5-rc.x）：size written in name，such as `IconFolderOpenOutline16`；
 *   - dsh 0.1.7+：remove size suffix、changeforfont weight suffix，such as `IconFolderOpenOutlineRegular` /
 *     `IconFolderOpenOutlineMedium`，sizechangeby `size` prop pass in。
 * ui-primitives is web shell Offreeze seed Module（notPluginRow），PluginNonemethodfixedit，
 * sameartifactwillgetHostthatoneversionOfExport；directlybycertainoneversionOfnamecharsolvebuildwillinotheroneversionupgetto
 * `undefined`，React rendertimethrow "Element type is invalid" put panelwholeitemshitcrash。
 *
 * thereforethisInbyoldnameExportsamenameComponent，RuntimeinTwonamecharIntakeexistsOfthatitems，andputoldnameInOf
 * sizeasDefault `size`（twoversionOfchartmarkallaccept `size` prop，0.1.5 OfDefaultValuepositiveisoldnameaftersuffix）。
 * twoversionallnonethatnamechartimeDowngradeforemptyComponentandalert，andnotletpanelcrashcollapse。
 */
import { createElement, type ComponentType } from 'react'
import * as primitives from '@deepseek-ai/dsh-client-ui-primitives'

type IconProps = { size?: number; className?: string }
type IconComponent = ComponentType<IconProps>

const table = primitives as unknown as Record<string, unknown>

function resolveIcon(names: readonly string[]): IconComponent | null {
  for (const name of names) {
    const candidate = table[name]
    if (typeof candidate === 'function' || (typeof candidate === 'object' && candidate !== null)) {
      return candidate as IconComponent
    }
  }
  return null
}

function icon(legacyName: string, currentName: string, defaultSize: number): IconComponent {
  const impl = resolveIcon([legacyName, currentName])
  if (impl === null) {
    console.warn(
      `[dsh-project-memory] host ui-primitives exports neither ${legacyName} nor ${currentName}; that icon renders nothing`,
    )
    return function MissingIcon() {
      return null
    }
  }
  function CompatIcon({ size = defaultSize, ...rest }: IconProps) {
    return createElement(impl as IconComponent, { size, ...rest })
  }
  CompatIcon.displayName = legacyName
  return CompatIcon
}

export const IconChevronDownOutline14 = icon('IconChevronDownOutline14', 'IconChevronDownOutlineRegular', 14)
export const IconChevronUpOutline14 = icon('IconChevronUpOutline14', 'IconChevronUpOutlineRegular', 14)
export const IconQuestionOutline14 = icon('IconQuestionOutline14', 'IconQuestionOutlineRegular', 14)
export const IconCloseOutline16 = icon('IconCloseOutline16', 'IconCloseOutlineRegular', 16)
export const IconFolderOpenOutline16 = icon('IconFolderOpenOutline16', 'IconFolderOpenOutlineRegular', 16)
export const IconCheckOutline16 = icon('IconCheckOutline16', 'IconCheckOutlineRegular', 16)
export const IconPlayOutline16 = icon('IconPlayOutline16', 'IconPlayOutlineRegular', 16)

// `/` menuSingleRowchartmark。oldnameOfsizeaftersuffixtwoversionandnot Consistent（haveOfis 14 haveOfis 16），
// placewiththisInOfDefault size onlyaffect"Hosttwoversionallnonethatnamechar"OfDowngradepath——normalpathbyHostselfdecide。
export const IconChecklistOutline16 = icon('IconChecklistOutline14', 'IconChecklistOutlineRegular', 14)
export const IconLightOutline16 = icon('IconLightOutline16', 'IconLightOutlineRegular', 16)
export const IconGlobeOutline16 = icon('IconGlobeOutline14', 'IconGlobeOutlineRegular', 14)
