import { Design } from '@valenced/discord/design'
import { getModules } from '@valenced/modules/finders'
import { withName } from '@valenced/modules/finders/filters'
import { instead } from '@valenced/patcher'
import { ChannelType } from '@vencord/discord-types/enums'
import { React } from '@valenced/react'
import { getAssetIdByName } from '@valenced/assets'
import { lookupModule } from '@valenced/modules/finders'
import { ConstantsModuleId } from '@valenced/discord/common/constants'
import { withDependencies, withProps } from '@valenced/modules/finders/filters'
import { proxify } from '@valenced/utils/proxy'
import { Stores } from '@valenced/discord/flux'
import type { PluginApi, PluginCleanupApi } from '@valenced/plugins/types'
import type { DiscordModules } from '@valenced/discord/types'

type MessageActionCreators = {
  jumpToMessage(config: { channelId?: string; messageId?: string; flash?: boolean; jumpType?: string }): void
}

const MessageActionCreators: MessageActionCreators = proxify(() => {
  const { relative, ordered } = withDependencies
  const [, slicedToArrayId] = lookupModule(withName('_slicedToArray'))!
  const [, asyncToGeneratorId] = lookupModule(withName('_asyncToGenerator'))
  const [module] = lookupModule(
    withProps<MessageActionCreators>('jumpToMessage').and(
      withDependencies(ordered([slicedToArrayId, asyncToGeneratorId, relative(1), relative(2)])),
    ),
  )
  return module
}, { hint: {} })!

type ChannelRouter = { transitionToChannel(id: string): void }
const ChannelRouter: ChannelRouter = proxify(() => {
  const { relative, ordered } = withDependencies
  const [module] = lookupModule(
    withProps('transitionToChannel', 'transitionToThread').and(
      withDependencies(ordered([ConstantsModuleId, relative(1), relative(2)])),
    ),
  )
  return module
}, { hint: {} })!

const Icons = proxify(
  () => ({
    ArrowLargeUpIcon: getAssetIdByName('ArrowLargeUpIcon')!,
    ArrowLargeDownIcon: getAssetIdByName('ArrowLargeDownIcon')!,
  }),
  { cache: true, hint: {} },
)

function jumpToTop(channelId: string, isDifferentChannel: boolean) {
  if (isDifferentChannel) ChannelRouter.transitionToChannel(channelId)
  MessageActionCreators.jumpToMessage({
    channelId,
    messageId: channelId,
    flash: true,
    jumpType: 'ANIMATED',
  })
}

type IconButtonElement = React.ReactElement<DiscordModules.Components.IconButtonProps>

function isJumpToBottomButton(button: IconButtonElement) {
  return button?.props?.icon === Icons.ArrowLargeDownIcon
}

function patch(JumpToPresentButton: any, cleanup: PluginCleanupApi) {
  const { ChannelStore } = Stores
  cleanup(instead(JumpToPresentButton, 'default', ([props], original) => {
    const result = original(props) as React.ReactElement<React.PropsWithChildren>
    if (!result) return null
    const bottomButton = result.props.children as IconButtonElement
    if (!isJumpToBottomButton(bottomButton)) return result
    const channel = ChannelStore.getChannel(props.channelId)
    const isDifferentChannel = channel?.type === ChannelType.GUILD_VOICE
    const topButton = React.cloneElement(bottomButton, {
      icon: Icons.ArrowLargeUpIcon,
      onPress: () => jumpToTop(props.channelId, isDifferentChannel),
      accessibilityLabel: 'Jump to Top',
    })
    result.props.children = (
      <Design.Stack>
        {topButton}
        {bottomButton}
      </Design.Stack>
    )
    return result
  }))
}

export default plugin({
  start(api: PluginApi) {
    const { cleanup, plugin: pluginApi } = api
    // If this plugin is installed after Discord's modules have loaded, reload
    // so the JumpToPresentButton patch can be registered.
    if (pluginApi.startedLate) pluginApi.requireReload()

    cleanup(getModules(
      withName('JumpToPresentButton'),
      module => patch(module, cleanup),
      { returnNamespace: true },
    ))
  },
})
