import { en } from './en'
import { ru } from './ru'
import { zh } from './zh'

export const translations = { en, zh, ru }

export type Language = 'en' | 'zh' | 'ru'
export type TranslationKeys = keyof typeof en
