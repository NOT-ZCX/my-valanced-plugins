import React from 'react'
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
const SOFTWARE_ROUTE = 'NOT_ZCX_MANAGER_SOFTWARE'
const PLUGINS_ROUTE = 'NOT_ZCX_MANAGER_PLUGINS'
const THEMES_ROUTE = 'NOT_ZCX_MANAGER_THEMES'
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

const styles = {
  page: { padding: 16, gap: 14 },
  heading: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' as const },
  body: { color: '#B9BBBE', fontSize: 14, lineHeight: 20 },
  link: { color: '#8EA1E1', fontWeight: '600' as const, paddingVertical: 8 },
}

function openLink(url: string) {
  RN.Linking.openURL(url)
}

function ManageSoftwareScreen() {
  const PluginsPage = pluginSettingsApi?.PluginsPage
  return (
    <RN.ScrollView contentContainerStyle={styles.page}>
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
    </RN.ScrollView>
  )
}

function ManagePluginsScreen() {
  const PluginsPage = pluginSettingsApi?.PluginsPage
  return (
    <RN.ScrollView contentContainerStyle={styles.page}>
      <RN.Text style={styles.heading}>Manage Plugins</RN.Text>
      <RN.Text style={styles.body}>
        Installed regular plugins from the com.notzcx namespace.
      </RN.Text>
      {PluginsPage ? <PluginsPage match={isRegularCustomPlugin} /> : null}
    </RN.ScrollView>
  )
}

function ManageThemesScreen() {
  const PluginsPage = pluginSettingsApi?.PluginsPage
  return (
    <RN.ScrollView contentContainerStyle={styles.page}>
      <RN.Text style={styles.heading}>Manage Themes</RN.Text>
      <RN.Text style={styles.body}>
        Installed theme plugins from the com.notzcx namespace. Choose individual color themes,
        fonts, icons, and emoji packs in Valenced Settings → Themes.
      </RN.Text>
      {PluginsPage ? <PluginsPage match={isCustomTheme} /> : null}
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
            settings: [SOFTWARE_ROUTE, PLUGINS_ROUTE, THEMES_ROUTE],
          }),
          registerSettingsItem(SOFTWARE_ROUTE, {
            parent: null,
            type: 'route',
            IconComponent: () => <TableRowAssetIcon name="PuzzlePieceIcon" />,
            useTitle: () => 'Manage Software',
            screen: {
              route: SOFTWARE_ROUTE,
              getComponent: () => ManageSoftwareScreen,
            },
          }),
          registerSettingsItem(PLUGINS_ROUTE, {
            parent: null,
            type: 'route',
            IconComponent: () => <TableRowAssetIcon name="PuzzlePieceIcon" />,
            useTitle: () => 'Manage Plugins',
            screen: {
              route: PLUGINS_ROUTE,
              getComponent: () => ManagePluginsScreen,
            },
          }),
          registerSettingsItem(THEMES_ROUTE, {
            parent: null,
            type: 'route',
            IconComponent: () => <TableRowAssetIcon name="PuzzlePieceIcon" />,
            useTitle: () => 'Manage Themes',
            screen: {
              route: THEMES_ROUTE,
              getComponent: () => ManageThemesScreen,
            },
          }),
          refreshSettings,
        )
        refreshSettings()
      }),
    )
  },
})
