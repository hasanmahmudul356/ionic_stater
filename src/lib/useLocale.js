// src/lib/language.service.js
import { useI18n } from 'vue-i18n';
import qb from "@/services/index.js";
import { useFunction } from "@/lib/useFunction.js";

export const useLocale = () => {

    const { locale, t } = useI18n();
    const { getUserUid } = useFunction();

    /**
     * Translation helper
     */
    const translate = (key, params) => {
        return t(key, params);
    };

    /**
     * LL: Inline language helper
     * Example: LL('Hello', 'হ্যালো')
     */
    const LL = (en, bn) => {
        return (locale.value || 'bn') === 'en' ? en : bn;
    };

    /**
     * Localized number (Bangla digits)
     */
    const locNum = (number) => {

        if (locale.value !== 'bn') return number;

        const banglaDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];

        return number
            .toString()
            .split('')
            .map(d => {
                const n = Number(d);
                return isNaN(n) ? d : banglaDigits[n];
            })
            .join('');
    };

    /**
     * Get current language
     */
    const getCurrentLanguage = () => locale.value || 'bn';

    /**
     * Language display for UI
     */
    const getLanguageDisplay = () => (locale.value === 'en' ? 'EN' : 'BN');

    /**
     * Apply language
     */
    const setLanguage = async (lang, save = true) => {

        if (!['en', 'bn'].includes(lang)) lang = 'bn';

        try {

            locale.value = lang;

            if (typeof document !== 'undefined') {
                document.documentElement.lang = lang;
            }

            if (!save) return true;

            const userUid = await getUserUid();

            await qb.table('users').update({ locale: lang });

            console.log('Language set to:', lang);

            return true;

        } catch (err) {

            console.error('Error setting language:', err);
            return false;

        }
    };

    /**
     * Load saved language
     */
    const loadSavedLanguage = async () => {

        try {

            const userUid = await getUserUid();

            const row = await qb.table('users').select('locale').first();

            const lang =
                row?.locale && ['en', 'bn'].includes(row.locale)
                    ? row.locale
                    : 'bn';

            await setLanguage(lang, false);

        } catch (err) {

            console.error('Error loading saved language:', err);
            await setLanguage('bn', false);

        }
    };

    /**
     * Toggle language
     */
    const toggleLanguage = async () => {

        const current = getCurrentLanguage();

        await setLanguage(current === 'en' ? 'bn' : 'en');

    };

    return {
        t: translate,
        locale,
        LL,
        locNum,
        getCurrentLanguage,
        getLanguageDisplay,
        setLanguage,
        loadSavedLanguage,
        toggleLanguage
    };

};