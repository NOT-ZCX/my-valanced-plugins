import React, { useState } from 'react'
import * as RN from 'react-native'
import TableRowAssetIcon from '@valenced/components/TableRowAssetIcon'
import {
  onSettingsModulesLoaded,
  refreshSettings,
  registerSettingsItem,
  registerSettingsSection,
} from '@valenced/discord/modules/settings'
import type { PluginMatchInfo } from '@valenced/types/plugins/settings.plugins'

const PREFIX = 'com.notzcx.'
const MANAGER_ID = 'com.notzcx.manager'
const SECTION_ID = 'NOT_ZCX_MANAGER'
const ROUTE_ID = 'NOT_ZCX_MANAGER_HOME'
const REPOSITORY_URL = 'https://github.com/NOT-ZCX/my-valanced-plugins'
const CREATOR_URL = 'https://github.com/NOT-ZCX'

type PluginSettingsApi = {
  PluginsPage: React.ComponentType<{ match: (info: PluginMatchInfo) => boolean }>
  claimPlugins: (match: (info: PluginMatchInfo) => boolean) => () => void
}

let pluginSettingsApi: PluginSettingsApi | undefined

function isCustomPlugin(info: PluginMatchInfo) {
  return info.id.startsWith(PREFIX) && info.id !== MANAGER_ID
}

function isCustomTheme(info: PluginMatchInfo) {
  return isCustomPlugin(info) && 'valenced.api.themes' in info.dependencies
}

function isRegularCustomPlugin(info: PluginMatchInfo) {
  return isCustomPlugin(info) && !isCustomTheme(info)
}

function ManagerScreen() {
  const [tab, setTab] = useState<'software' | 'plugins' | 'themes'>('software')
  const styles = {
    page: { padding: 16, gap: 14 },
    tabs: { flexDirection: 'row' as const, gap: 8 },
    tab: { flex: 1, paddingVertical: 10, paddingHorizontal: 5, borderRadius: 10, alignItems: 'center' as const },
    active: { backgroundColor: '#5865F2' },
    inactive: { backgroundColor: '#303136' },
    tabText: { color: '#FFFFFF', fontWeight: '600' as const, fontSize: 12 },
    heading: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' as const },
    body: { color: '#B9BBBE', fontSize: 14, lineHeight: 20 },
    link: { color: '#8EA1E1', fontWeight: '600' as const, paddingVertical: 8 },
  }

  const openLink = (url: string) => RN.Linking.openURL(url)
  const PluginsPage = pluginSettingsApi?.PluginsPage

  return (
    <RN.ScrollView contentContainerStyle={styles.page}>
      <RN.View style={styles.tabs}>
        {([
          ['software', 'Manage Software'],
          ['plugins', 'Manage Plugins'],
          ['themes', 'Manage Themes'],
        ] as const).map(([key, label]) => (
          <RN.Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === key }}
            onPress={() => setTab(key)}
            style={[styles.tab, tab === key ? styles.active : styles.inactive]}
          >
            <RN.Text style={styles.tabText}>{label}</RN.Text>
          </RN.Pressable>
        ))}
      </RN.View>

      {tab === 'software' ? (
        <RN.View style={{ gap: 10 }}>
          <RN.Text style={styles.heading}>Manage your custom software</RN.Text>
          <RN.Text style={styles.body}>
            This page shows installed plugins and theme plugins published under the com.notzcx
            namespace. Use each item's Valenced controls to enable, disable, or open its options.
          </RN.Text>
          <RN.Text style={styles.body}>
            Theme packs are selected separately in Settings → Themes. Disabling a theme plugin
            makes its provided packs unavailable.
          </RN.Text>
          <RN.Pressable onPress={() => openLink(REPOSITORY_URL)}>
            <RN.Text style={styles.link}>Open plugin repository ↗</RN.Text>
          </RN.Pressable>
          <RN.Pressable onPress={() => openLink(CREATOR_URL)}>
            <RN.Text style={styles.link}>Creator: NOT-ZCX ↗</RN.Text>
          </RN.Pressable>
          {PluginsPage ? <PluginsPage match={isCustomPlugin} /> : null}
        </RN.View>
      ) : tab === 'plugins' ? (
        <RN.View style={{ gap: 10 }}>
          <RN.Text style={styles.heading}>Manage Plugins</RN.Text>
          <RN.Text style={styles.body}>
            Installed regular plugins from the com.notzcx namespace.
          </RN.Text>
          {PluginsPage ? <PluginsPage match={isRegularCustomPlugin} /> : null}
        </RN.View>
      ) : (
        <RN.View style={{ gap: 10 }}>
          <RN.Text style={styles.heading}>Manage Themes</RN.Text>
          <RN.Text style={styles.body}>
            Installed theme plugins from the com.notzcx namespace. Choose individual color themes,
            fonts, icons, and emoji packs in Valenced Settings → Themes.
          </RN.Text>
          {PluginsPage ? <PluginsPage match={isCustomTheme} /> : null}
        </RN.View>
      )}
    </RN.ScrollView>
  )
}

export default plugin({
  start({ pluginSettings, cleanup }) {
    pluginSettingsApi = pluginSettings as PluginSettingsApi
    cleanup(() => {
      pluginSettingsApi = undefined
    })

    cleanup(pluginSettings.claimPlugins(isCustomPlugin))

    cleanup(
      onSettingsModulesLoaded(() => {
        cleanup(
          registerSettingsSection(SECTION_ID, {
            label: 'Custom Software Manager',
            settings: [ROUTE_ID],
          }),
          registerSettingsItem(ROUTE_ID, {
            parent: null,
            type: 'route',
            IconComponent: () => <TableRowAssetIcon name="PuzzlePieceIcon" />,
            useTitle: () => 'Custom Software Manager',
            screen: {
              route: ROUTE_ID,
              getComponent: () => ManagerScreen,
            },
          } as any),
          refreshSettings,
        )
        refreshSettings()
      }),
    )
  },
})
