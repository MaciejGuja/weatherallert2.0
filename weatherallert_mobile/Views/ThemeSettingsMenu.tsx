import { useRef } from 'react';
import type { RefObject } from 'react';
import {
    View,
    Text,
    Pressable,
    StyleSheet,
    Platform,
    type ViewInstance,
} from 'react-native';
import type { ThemeCode } from '../App';

type ThemeSettingsProps = {
    isOpen: boolean;
    onClose: () => void;
    toggleButtonRef: RefObject<ViewInstance | null>;
    onLogout: () => void;
    translateKey: Map<string, string>;
    onThemeChange: (code: ThemeCode) => void;
    themeManager: Map<string, string>;
};

export function ThemeSettingsMenu({
    isOpen,
    onClose,
    translateKey,
    onThemeChange,
    themeManager,
}: ThemeSettingsProps) {
    const menuRef = useRef<ViewInstance | null>(null);

    const handleTheme = (code: ThemeCode) => {
        onThemeChange(code);
    };

    const menuBg = themeManager?.get('theme-mobile-theme-menu-bg') ?? '#f8f9fa';
    const menuPressed = themeManager?.get('theme-mobile-theme-menu-pressed') ?? '#cccfd6';
    const menuShadow = themeManager?.get('theme-mobile-theme-menu-shadow') ?? 'rgba(0,0,0,0.1)';
    const btnText = themeManager?.get('theme-mobile-text-primary') ?? '#373e46';

    return (
        <>
            {isOpen && (
                <Pressable style={styles.backdrop} onPress={onClose} />
            )}

            <View
                ref={menuRef}
                pointerEvents={isOpen ? 'auto' : 'none'}
                style={[
                    styles.menu,
                    {
                        backgroundColor: menuBg,
                        shadowColor: menuShadow,
                        transform: [{ translateX: isOpen ? 0 : 300 }],
                    },
                ]}
            >
                <Pressable
                    style={({ pressed }) => [
                        styles.btnPrimary,
                        pressed && { backgroundColor: menuPressed },
                    ]}
                    onPress={() => handleTheme('wh')}
                >
                    <Text style={[styles.btnLanguageText, { color: btnText }]}>
                        {translateKey.get('theme-white')}
                    </Text>
                </Pressable>

                <Pressable
                    style={({ pressed }) => [
                        styles.btnPrimary,
                        pressed && { backgroundColor: menuPressed },
                    ]}
                    onPress={() => handleTheme('bl')}
                >
                    <Text style={[styles.btnLanguageText, { color: btnText }]}>
                        {translateKey.get('theme-black')}
                    </Text>
                </Pressable>

                <Pressable
                    style={({ pressed }) => [
                        styles.btnPrimary,
                        pressed && { backgroundColor: menuPressed },
                    ]}
                    onPress={() => handleTheme('ol')}
                >
                    <Text style={[styles.btnLanguageText, { color: btnText }]}>
                        {translateKey.get('theme-olive')}
                    </Text>
                </Pressable>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.15)',
        zIndex: 1500,
    },
    menu: {
        position: 'absolute',
        top: 140,
        right: 0,
        width: 220,
        paddingVertical: 8,
        zIndex: 1501,
        borderRadius: 12,
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: -2, height: 2 },
        elevation: 6,
    },
    btnPrimary: {
        paddingVertical: 12,
        paddingHorizontal: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        columnGap: 12,
    },
    btnLanguageText: {
        fontSize: 15,
        fontWeight: '500',
    },
});