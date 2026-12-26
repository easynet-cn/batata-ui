import { describe, it, expect, beforeEach } from 'vitest'
import { globalNotifications } from '../useNotifications'
import { resetSettings, updateSettings } from '../useSettings'
import { toast } from '@/utils/error'

describe('notification and toast integration', () => {
  beforeEach(() => {
    localStorage.clear()
    resetSettings()
    globalNotifications.clearAll()
  })

  it('mirrors toasts into the notification history with unread count', () => {
    toast.success('Config saved')
    expect(globalNotifications.notifications.value).toHaveLength(1)
    expect(globalNotifications.notifications.value[0]?.title).toBe('Config saved')
    expect(globalNotifications.unreadCount.value).toBe(1)

    globalNotifications.markAllAsRead()
    expect(globalNotifications.unreadCount.value).toBe(0)
    expect(globalNotifications.notifications.value[0]?.read).toBe(true)
  })

  it('deduplicates identical toasts in the same window', () => {
    expect(toast.error('Duplicate error')).toBeGreaterThan(0)
    expect(toast.error('Duplicate error')).toBe(-1)
    expect(globalNotifications.notifications.value).toHaveLength(1)
  })

  it('suppresses toasts and history when notifications are disabled', () => {
    updateSettings({ enableNotifications: false })
    expect(toast.info('Should not appear')).toBe(-1)
    expect(globalNotifications.notifications.value).toHaveLength(0)
  })

  it('cancels auto-removal timers when clearing all notifications', () => {
    globalNotifications.addNotification({ type: 'info', title: 'Temp', duration: 10000 })
    expect(globalNotifications.notifications.value).toHaveLength(1)
    globalNotifications.clearAll()
    expect(globalNotifications.notifications.value).toHaveLength(0)
    expect(globalNotifications.unreadCount.value).toBe(0)
  })
})
