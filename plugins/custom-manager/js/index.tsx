/// <reference types="@valenced/themes-api/hidden" />
import React from 'react'
import { useStore } from 'zustand/react'
import type { PluginApi, PreInitPluginApi } from '@valenced/plugins/types'
import type { ThemesStoreState } from '@valenced/themes-api/store'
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

type PluginSettingsApi = PluginApi['pluginSettings']
type ThemesInternal = PreInitPluginApi['themesInternal']
let pluginSettingsApi: PluginSettingsApi | undefined
let themesInternal: ThemesInternal | undefined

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
      {PluginsPage ? <PluginsPage match={isCustomPlugin} onBrowse={() => openLink(REPOSITORY_URL)} /> : null}
    </RN.ScrollView>
  )
}

function ManagePluginsScreen() {
  const PluginsPage = pluginSettingsApi?.PluginsPage
  const BrowsePage = pluginSettingsApi?.BrowsePage
  return (
    <RN.ScrollView contentContainerStyle={styles.page}>
      <RN.Text style={styles.heading}>Plugins</RN.Text>
      <RN.Text style={styles.body}>Installed plugins use Valenced's native enable, disable, settings, and update controls.</RN.Text>
      <RN.Text style={styles.heading}>Installed plugins</RN.Text>
      {PluginsPage ? <PluginsPage match={isRegularCustomPlugin} onBrowse={() => openLink(REPOSITORY_URL)} /> : null}
      <RN.Text style={styles.heading}>Available in your repository</RN.Text>
      <RN.Text style={styles.body}>Newly published plugins appear after the repository refreshes. Use Valenced's supported install flow to add them.</RN.Text>
      {BrowsePage ? <BrowsePage match={isRegularCustomPlugin} empty="No custom plugins are currently available." /> : null}
    </RN.ScrollView>
  )
}

function ThemePicker() {
  const internal = themesInternal!
  const store = internal.store.themesStore
  const groups = useStore(store, (state: ThemesStoreState) => state.groups)
  const providers = useStore(store, (state: ThemesStoreState) => state.providers)
  const selected = useStore(store, (state: ThemesStoreState) => state.selected.colors)
  const choices: Array<{key:string; plugin:string|null; group:string; theme:string; name:string; description?:string; provider?:string; active:boolean}> = [{
    key:'discord', plugin:null, group:'', theme:'', name:'Discord default',
    description:'Restore the standard Discord color palette.', active:!selected
  }]
  for (const [pluginId, pluginGroups] of Object.entries(groups)) {
    for (const [groupId, group] of Object.entries(pluginGroups)) {
      for (const [themeId, theme] of Object.entries(group.themes)) {
        choices.push({
          key:JSON.stringify([pluginId,groupId,themeId]), plugin:pluginId, group:groupId,
          theme:themeId, name:theme.name, description:theme.description ?? group.description,
          provider:providers[pluginId]?.name ?? pluginId,
          active:selected?.plugin===pluginId && selected.group===groupId && selected.theme===themeId
        })
      }
    }
  }
  const apply = async (choice: typeof choices[number]) => {
    try {
      if (choice.plugin === null) await internal.store.selectTheme(null)
      else await internal.store.selectTheme(choice.plugin, choice.group, choice.theme)
    } catch (error) { RN.Alert.alert('Unable to apply theme', String(error)) }
  }
  return <RN.View style={{gap:10}}>
    {choices.map(choice => <RN.Pressable key={choice.key} onPress={() => apply(choice)}
      style={{backgroundColor:choice.active?'#252943':'#202225',borderColor:choice.active?'#5865F2':'#34363C',borderWidth:1,borderRadius:12,padding:14,gap:5}}
      accessibilityRole="button" accessibilityState={{selected:choice.active}}>
      <RN.View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
        <RN.Text style={styles.heading}>{choice.name}</RN.Text>
        {choice.active ? <RN.Text style={{color:'#A5B4FC',fontWeight:'700'}}>SELECTED</RN.Text> : null}
      </RN.View>
      {choice.provider ? <RN.Text style={styles.body}>{choice.provider}</RN.Text> : null}
      {choice.description ? <RN.Text style={styles.body}>{choice.description}</RN.Text> : null}
    </RN.Pressable>)}
    {choices.length===1 ? <RN.Text style={styles.body}>No installed color themes yet. Browse theme plugins below.</RN.Text> : null}
  </RN.View>
}

function ManageThemesScreen() {
  const PluginsPage = pluginSettingsApi?.PluginsPage
  const BrowsePage = pluginSettingsApi?.BrowsePage
  return <RN.ScrollView contentContainerStyle={styles.page}>
    <RN.Text style={styles.heading}>Themes</RN.Text>
    <RN.Text style={styles.body}>Choose an installed color theme. Valenced saves your selection and applies it immediately.</RN.Text>
    <RN.Text style={styles.heading}>Choose a theme</RN.Text>
    <ThemePicker />
    <RN.Text style={styles.heading}>Installed theme plugins</RN.Text>
    <RN.Text style={styles.body}>Use Valenced's native controls to enable or disable theme providers.</RN.Text>
    {PluginsPage ? <PluginsPage match={isCustomTheme} onBrowse={() => openLink(REPOSITORY_URL)} /> : null}
    <RN.Text style={styles.heading}>Available theme plugins</RN.Text>
    {BrowsePage ? <BrowsePage match={isCustomTheme} empty="No custom theme plugins are currently available." /> : null}
  </RN.ScrollView>
}

export default plugin({
  preInit({ themesInternal: internal }) { themesInternal = internal },
  start({ pluginSettings, cleanup }) {
    pluginSettingsApi = pluginSettings
    cleanup(() => {
      pluginSettingsApi = undefined
      themesInternal = undefined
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
