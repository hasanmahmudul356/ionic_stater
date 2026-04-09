// src/lib/useTheme.js

import { ref, computed } from 'vue'
import qb from "@/services/index.js";
import { useFunction } from "@/lib/useFunction.js";

/**
 * 🔒 GLOBAL SHARED STATE (Singleton)
 */

const themeMode = ref('system')
const systemPrefersDark = ref(false)
let initialized = false
let mediaQuery = null

export function useTheme() {

    const { getUserUid } = useFunction()

    /**
     * ================= COMPUTED =================
     */

    const effectiveTheme = computed(() => {
        if (themeMode.value === 'system') {
            return systemPrefersDark.value ? 'dark' : 'light'
        }
        return themeMode.value
    })

    const isDarkMode = computed(() => effectiveTheme.value === 'dark')

    /**
     * ================= DATABASE =================
     */

    const saveThemeToDB = async (theme) => {
        try {
            const existing = await qb.table('users').first()

            if (existing) {
                await qb.table('users').where('id', existing.id).update({theme:theme})
            }

        } catch (err) {
            console.error('Theme save error:', err)
        }
    }

    const loadThemeFromDB = async () => {
        try {
            const row = await qb.table('users').select('theme').first();

            return row?.theme || null

        } catch (err) {

            console.error('Theme load error:', err)
            return null

        }
    }

    /**
     * ================= APPLY THEME =================
     */

    const applyThemeToDocument = (theme) => {

        const root = document.documentElement

        root.classList.remove('light', 'dark')
        root.classList.add(theme)

        root.setAttribute('theme', theme)

        // Ionic dark mode support
        document.body.classList.toggle('dark', theme === 'dark')

        updateStatusBar(theme)
    }

    /**
     * ================= STATUS BAR =================
     */

    const updateStatusBar = (theme) => {

        if (!window.Capacitor?.Plugins?.StatusBar) return

        const { StatusBar } = window.Capacitor.Plugins

        if (theme === 'dark') {

            StatusBar.setBackgroundColor({ color: '#121212' })
            StatusBar.setStyle({ style: 'DARK' })

        } else {

            StatusBar.setBackgroundColor({ color: '#ffffff' })
            StatusBar.setStyle({ style: 'LIGHT' })

        }

    }

    /**
     * ================= SYSTEM THEME =================
     */

    const checkSystemPreference = async () => {
        mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
        systemPrefersDark.value = mediaQuery.matches;
        return mediaQuery.matches;

    }

    const handleSystemThemeChange = (e) => {

        systemPrefersDark.value = e.matches

        if (themeMode.value === 'system') {

            applyThemeToDocument(
                e.matches ? 'dark' : 'light'
            )

        }

    }

    /**
     * ================= INIT (ONLY ONCE) =================
     */

    const initTheme = async () => {

        if (initialized) return
        initialized = true

        const systemIsDark = await checkSystemPreference();

        const savedTheme = await loadThemeFromDB()

        await console.log('them loaded SSS',savedTheme)

        themeMode.value = savedTheme ? savedTheme : 'system';

        const themeToApply = (themeMode.value === 'system') ? (systemIsDark ? 'dark' : 'light') : themeMode.value;

        applyThemeToDocument(themeToApply)

        mediaQuery.addEventListener(
            'change',
            handleSystemThemeChange
        )
    }

    /**
     * ================= ACTIONS =================
     */

    const setTheme = async (theme) => {

        if (!['light', 'dark', 'system'].includes(theme)) return

        themeMode.value = theme

        await saveThemeToDB(theme)

        const themeToApply = theme === 'system' ? (systemPrefersDark.value ? 'dark' : 'light') : theme

        applyThemeToDocument(themeToApply)

    }

    const toggleTheme = async () => {

        if (themeMode.value === 'system') {

            await setTheme(
                systemPrefersDark.value ? 'light' : 'dark'
            )

        } else {

            await setTheme(
                themeMode.value === 'light'
                    ? 'dark'
                    : 'light'
            )

        }

    }

    const resetToSystemDefault = async () => {

        await setTheme('system')

    }

    return {

        themeMode,
        effectiveTheme,
        isDarkMode,
        systemPrefersDark,

        initTheme,
        setTheme,
        toggleTheme,
        resetToSystemDefault

    }

}