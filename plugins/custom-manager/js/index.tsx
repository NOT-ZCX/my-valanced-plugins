import type { PluginMatchInfo } from '@valenced/types/plugins/settings.plugins'

const PREFIX = 'com.notzcx.'
const MANAGER_ID = 'com.notzcx.manager'
const REPOSITORY_URL = 'https://github.com/NOT-ZCX/my-valanced-plugins'
const CREATOR_URL = 'https://github.com/NOT-ZCX'

function isCustomPlugin(info: PluginMatchInfo) {
  return info.id.startsWith(PREFIX) && info.id !== MANAGER_ID
}

function isCustomTheme(info: PluginMatchInfo) {
  // PluginMatchInfo.dependencies is a dependency map keyed by plugin ID,
  // not an array. Use the same shape documented by Valenced.
  return isCustomPlugin(info) && 'valenced.api.themes' in info.dependencies
}

function isRegularCustomPlugin(info: PluginMatchInfo) {
  return isCustomPlugin(info) && !isCustomTheme(info)
}

function ManagerScreen({ api }: { api: any }) {
  const React = api.unscoped.react.React
  const RN = api.unscoped.react.ReactNative
  const settings = api.pluginSettings
  const [tab, setTab] = React.useState('manage')

  const styles = {
    page: { padding: 16, gap: 14 },
    tabs: { flexDirection: 'row', gap: 8 },
    tab: { flex: 1, paddingVertical: 10, paddingHorizontal: 6, borderRadius: 10, alignItems: 'center' },
    active: { backgroundColor: '#5865F2' },
    inactive: { backgroundColor: '#303136' },
    tabText: { color: '#FFFFFF', fontWeight: '600', fontSize: 12 },
    heading: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
    body: { color: '#B9BBBE', fontSize: 14, lineHeight: 20 },
    link: { color: '#8EA1E1', fontWeight: '600', paddingVertical: 8 },
  } as const

  const openLink = (url: string) => RN.Linking.openURL(url)

  return React.createElement(
    RN.ScrollView,
    { contentContainerStyle: styles.page },
    React.createElement(
      RN.View,
      { style: styles.tabs },
      ...[
        ['manage', 'Manage Custom'],
        ['plugins', 'Custom Plugins'],
        ['themes', 'Custom Themes'],
      ].map(([key, label]) =>
        React.createElement(
          RN.Pressable,
          {
            key,
            onPress: () => setTab(key),
            style: [styles.tab, tab === key ? styles.active : styles.inactive],
          },
          React.createElement(RN.Text, { style: styles.tabText }, label),
        ),
      ),
    ),
    tab === 'manage'
      ? React.createElement(
          RN.View,
          { style: { gap: 10 } },
          React.createElement(RN.Text, { style: styles.heading }, 'Manage your custom content'),
          React.createElement(RN.Text, { style: styles.body }, 'This list shows installed plugins and theme plugins whose IDs begin with com.notzcx. You can use each item’s Valenced enable/disable control here.'),
          React.createElement(RN.Text, { style: styles.body }, 'Theme packs are selected separately in Valenced Settings → Themes. Disabling a theme plugin makes its provided packs unavailable.'),
          React.createElement(RN.Pressable, { onPress: () => openLink(REPOSITORY_URL) },
            React.createElement(RN.Text, { style: styles.link }, 'Open plugin repository ↗')),
          React.createElement(RN.Pressable, { onPress: () => openLink(CREATOR_URL) },
            React.createElement(RN.Text, { style: styles.link }, 'Creator: NOT-ZCX ↗')),
          React.createElement(settings.PluginsPage, { match: isCustomPlugin }),
        )
      : tab === 'plugins'
        ? React.createElement(
            RN.View,
            { style: { gap: 10 } },
            React.createElement(RN.Text, { style: styles.heading }, 'Custom Plugins'),
            React.createElement(RN.Text, { style: styles.body }, 'Installed regular plugins from your custom namespace. Use the controls on each plugin to enable or disable it.'),
            React.createElement(settings.PluginsPage, { match: isRegularCustomPlugin }),
          )
        : React.createElement(
            RN.View,
            { style: { gap: 10 } },
            React.createElement(RN.Text, { style: styles.heading }, 'Custom Themes'),
            React.createElement(RN.Text, { style: styles.body }, 'Installed theme plugins from your custom namespace. Enable or disable them here. To choose an individual color theme, font pack, icon pack, or emoji pack, open Valenced Settings → Themes.'),
            React.createElement(settings.PluginsPage, { match: isCustomTheme }),
          ),
  )
}

export default plugin({
  start({ pluginSettings, cleanup }) {
    cleanup(pluginSettings.claimPlugins(isCustomPlugin))
  },
  SettingsComponent({ api }) {
    return ManagerScreen({ api })
  },
})
