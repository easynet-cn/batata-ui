import {
  LayoutDashboard,
  FileCode,
  History,
  Radio,
  RefreshCw,
  Server,
  Users,
  Sparkles,
  MessageSquare,
  Bot,
  Package,
  Cpu,
  Puzzle,
  ShieldAlert,
  UserCheck,
  Key,
  Layers,
  Network,
  Globe2,
  Activity,
  Cog,
  Boxes,
  GitBranch,
  KeyRound,
  Upload,
  Globe,
  KeySquare,
  Star,
  Shield,
  Info,
  Settings2,
} from '@lucide/vue'
import type { TranslationKeys } from '@/i18n'

export interface NavItem {
  path: string
  label: string
  icon: unknown
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

type Translate = (key: TranslationKeys) => string

export interface NavFeatures {
  /** Mirrors console-ui-next sidebar.tsx function_mode / ai_enabled / copilot_enabled gating. */
  configAvailable?: boolean
  namingAvailable?: boolean
  aiAvailable?: boolean
  pluginAvailable?: boolean
  copilotEnabled?: boolean
}

export function buildNacosNavGroups(
  t: Translate,
  isGlobalAdmin: boolean,
  features: NavFeatures = {},
): NavGroup[] {
  const {
    configAvailable = true,
    namingAvailable = true,
    aiAvailable = true,
    pluginAvailable = true,
    copilotEnabled = true,
  } = features

  const groups: NavGroup[] = [
    {
      title: t('overview'),
      items: [{ path: '/', label: t('dashboard'), icon: LayoutDashboard }],
    },
  ]

  if (configAvailable) {
    groups.push({
      title: t('configManagement'),
      items: [
        { path: '/configs', label: t('configList'), icon: FileCode },
        { path: '/config/history', label: t('historicalVersions'), icon: History },
        { path: '/config/listeners', label: t('listeningToQuery'), icon: Radio },
        { path: '/config/sync', label: t('configSync'), icon: RefreshCw },
      ],
    })
  }

  if (namingAvailable) {
    groups.push({
      title: t('serviceManagement'),
      items: [
        { path: '/services', label: t('serviceList'), icon: Server },
        { path: '/subscribers', label: t('subscriberList'), icon: Users },
      ],
    })
  }

  if (aiAvailable) {
    groups.push({
      title: t('aiRegistry'),
      items: [
        { path: '/skills', label: t('skills'), icon: Sparkles },
        { path: '/prompts', label: t('prompts'), icon: MessageSquare },
        { path: '/agents', label: t('agents'), icon: Bot },
        { path: '/agentspecs', label: t('agentSpecs'), icon: Package },
        { path: '/mcp', label: t('mcpServers'), icon: Cpu },
      ],
    })
  }

  if (pluginAvailable) {
    groups.push({
      title: t('pluginManagement'),
      items: [{ path: '/plugins', label: t('plugins'), icon: Puzzle }],
    })
  }

  // Authority control is admin-only
  if (isGlobalAdmin) {
    groups.push({
      title: t('authorityControl'),
      items: [
        { path: '/users', label: t('users'), icon: UserCheck },
        { path: '/roles', label: t('roles'), icon: ShieldAlert },
        { path: '/permissions', label: t('permissions'), icon: Key },
      ],
    })
  }

  const platformItems: NavItem[] = [
    { path: '/namespaces', label: t('namespaces'), icon: Layers },
    { path: '/cluster', label: t('cluster'), icon: Network },
    { path: '/datacenters', label: t('multiDatacenter'), icon: Globe2 },
    { path: '/tracing', label: t('tracing'), icon: Activity },
  ]
  if (copilotEnabled) {
    platformItems.push(
      { path: '/settings', label: t('settingCenter'), icon: Cog },
      { path: '/copilot-settings', label: t('copilotSettings'), icon: Sparkles },
    )
  }
  groups.push({ title: '', items: platformItems })

  return groups
}

export function buildApolloNavGroups(t: Translate): NavGroup[] {
  return [
    {
      title: t('overview'),
      items: [{ path: '/apollo/apps', label: t('apolloApps'), icon: Boxes }],
    },
    {
      title: t('configManagement'),
      items: [
        { path: '/apollo/namespace', label: t('apolloItems'), icon: FileCode },
        { path: '/apollo/releases', label: t('apolloReleases'), icon: GitBranch },
        { path: '/apollo/clusters', label: t('apolloClusters'), icon: Network },
        { path: '/apollo/app-namespaces', label: t('apolloAppNamespaces'), icon: Layers },
        { path: '/apollo/access-keys', label: t('apolloAccessKeys'), icon: KeyRound },
        { path: '/apollo/instances', label: t('apolloInstances'), icon: Server },
        { path: '/apollo/import-export', label: t('apolloImportExport'), icon: Upload },
      ],
    },
    {
      title: t('system'),
      items: [
        { path: '/apollo/global-search', label: t('apolloGlobalSearch'), icon: Globe },
        { path: '/apollo/consumers', label: t('apolloConsumers'), icon: KeySquare },
        { path: '/apollo/favorites', label: t('apolloFavorites'), icon: Star },
        { path: '/apollo/audit', label: t('apolloAudit'), icon: Shield },
        { path: '/apollo/system-info', label: t('apolloSystemInfo'), icon: Info },
        { path: '/apollo/users', label: t('apolloUserManagement'), icon: Users },
        { path: '/apollo/user-tokens', label: t('apolloUserTokens'), icon: KeySquare },
        { path: '/apollo/server-config', label: t('apolloServerConfig'), icon: Settings2 },
        { path: '/apollo/system-permission', label: t('apolloSystemPermission'), icon: Shield },
      ],
    },
  ]
}
