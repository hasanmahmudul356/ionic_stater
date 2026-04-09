
import { createI18n } from 'vue-i18n'
import { Preferences } from '@capacitor/preferences'
import en from './locales/en.json'
import bn from './locales/bn.json'

const messages = { en, bn }

let currentLocale = 'en'

;(async () => {
    try {
        const { value } = await Preferences.get({ key: 'language' })
        if (value) {
            currentLocale = value
        }
    } catch (error) {
        console.error('Error loading language:', error)
    }
})()

const i18n = createI18n({
    legacy: false,
    locale: currentLocale,
    fallbackLocale: 'en',
    messages,
    datetimeFormats: {
        en: {
            short: {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            },
            long: {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long',
                hour: 'numeric',
                minute: 'numeric'
            }
        },
        bn: {
            short: {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            },
            long: {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long',
                hour: 'numeric',
                minute: 'numeric',
                hour12: true
            }
        }
    }
})

export default i18n