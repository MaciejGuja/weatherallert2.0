import { useRef, useState } from 'react';
import type { ViewInstance } from 'react-native';
import type { LanguageCode, ThemeCode } from '../App';
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  Platform,
  type ImageSourcePropType,
} from 'react-native';
import { SideSettingsMenu } from './SideSettingsMenu';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TranslateSettingsMenu } from './TranslateSettingsMenu';
import { ThemeSettingsMenu } from './ThemeSettingsMenu';

type ViewType = 'none' | 'conditions' | 'forecast' | 'allerts';

type TopMenuProps = {
  onViewChanged: (view: ViewType) => void;
  onLogout: () => void;
  translateKey: Map<string, string>;
  themeManager: Map<string, string>;
  onThemeChange: (code: ThemeCode) => void;
  onLanguageChange: (code: LanguageCode) => void;
  activeView?: ViewType;
};

const LOGO_MAP: Record<string, ImageSourcePropType> = {
  '/weather_allert_logo_transparent.png': require('../assets/weather_allert_logo_transparent.png'),
  '/weather_allert_logo_white.png': require('../assets/weather_allert_logo_white.png'),
  '/weather_allert_logo_olive.png': require('../assets/weather_allert_logo_olive.png'),
};

const ICON_MAP: Record<string, ImageSourcePropType> = {
  '/theme_changer_transparent.png': require('../assets/theme_changer_transparent.png'),
  '/theme_changer_white.png': require('../assets/theme_changer_white.png'),
  '/theme_changer_olive.png': require('../assets/theme_changer_olive.png'),
  '/translate_transparent.png': require('../assets/translate_transparent.png'),
  '/translate_white.png': require('../assets/translate_white.png'),
  '/translate_olive.png': require('../assets/translate_olive.png'),
  '/settings_transparent.png': require('../assets/settings_transparent.png'),
  '/settings_white.png': require('../assets/settings_white.png'),
  '/settings_olive.png': require('../assets/settings_olive.png'),
};

function resolveImage(
  map: Record<string, ImageSourcePropType>,
  key: string | undefined | null,
  fallback: ImageSourcePropType
): ImageSourcePropType {
  if (!key || key === 'none' || key.startsWith('invert(')) return fallback;
  return map[key] ?? fallback;
}

export function TopMenu({
  onViewChanged,
  translateKey,
  themeManager,
  onThemeChange,
  activeView = 'none',
  onLogout,
  onLanguageChange,
}: TopMenuProps) {
  const [isSideSettingsOpen, setSettingsOpen] = useState(false);
  const [isTranslateSettingsOpen, setIsTranslateSettingsOpen] = useState(false);
  const [isThemeSettingsOpen, setIsThemeSettingsOpen] = useState(false);

  const menuRef = useRef<ViewInstance | null>(null);
  const settingsBtnRef = useRef<ViewInstance | null>(null);
  const translateBtnRef = useRef<ViewInstance | null>(null);
  const themeBtnRef = useRef<ViewInstance | null>(null);

  const insets = useSafeAreaInsets();

  const bg = themeManager?.get('theme-topbar-bg') ?? '#f8f9fa';
  const border = themeManager?.get('theme-topbar-border') ?? '#e0e0e0';
  const textColor = themeManager?.get('theme-text-primary') ?? '#373e46';
  const btnBg = themeManager?.get('theme-topbar-button') ?? '#f8f9fa';
  const btnPressed = themeManager?.get('theme-topbar-button-pressed') ?? '#cccfd6';

  const logoSrc = resolveImage(
    LOGO_MAP,
    themeManager?.get('theme-logo'),
    require('../assets/weather_allert_logo_transparent.png')
  );
  const themeIconSrc = resolveImage(
    ICON_MAP,
    themeManager?.get('theme-theme-icon'),
    require('../assets/theme_changer_transparent.png')
  );
  const translateIconSrc = resolveImage(
    ICON_MAP,
    themeManager?.get('theme-translate-icon'),
    require('../assets/translate_transparent.png')
  );
  const settingsIconSrc = resolveImage(
    ICON_MAP,
    themeManager?.get('theme-settings-icon'),
    require('../assets/settings_transparent.png')
  );

  return (
    <>
      <View style={[styles.topBar, { paddingTop: insets.top, backgroundColor: bg, borderBottomColor: border }]}>
        <Image
          source={logoSrc}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.topActions}>
          <Pressable
            ref={themeBtnRef}
            style={({ pressed }) => [
              styles.topIconButton,
              { backgroundColor: pressed ? btnPressed : btnBg },
            ]}
            onPress={() => {
              setIsThemeSettingsOpen(!isThemeSettingsOpen);
            }}
          >
            <Image
              source={themeIconSrc}
              style={styles.topIcon}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            ref={translateBtnRef}
            style={({ pressed }) => [
              styles.topIconButton,
              { backgroundColor: pressed ? btnPressed : btnBg },
            ]}
            onPress={() => {
              setIsTranslateSettingsOpen(!isTranslateSettingsOpen);
            }}
          >
            <Image
              source={translateIconSrc}
              style={styles.topIcon}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            ref={settingsBtnRef}
            style={({ pressed }) => [
              styles.topIconButton,
              { backgroundColor: pressed ? btnPressed : btnBg },
            ]}
            onPress={() => {
              setSettingsOpen(!isSideSettingsOpen);
            }}
          >
            <Image
              source={settingsIconSrc}
              style={styles.topIcon}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom, backgroundColor: bg, borderTopColor: border }]}>
        <View style={styles.bottomContent}>
          <Pressable
            style={({ pressed }) => [
              styles.menuOption,
              { backgroundColor: activeView === 'conditions' ? btnPressed : btnBg },
              pressed && { backgroundColor: btnPressed },
            ]}
            onPress={() => onViewChanged('conditions')}
          >
            <Text style={[styles.menuOptionText, { color: textColor }]}>
              {translateKey.get('tob-bar-current-conditions')}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuOption,
              { backgroundColor: activeView === 'forecast' ? btnPressed : btnBg },
              pressed && { backgroundColor: btnPressed },
            ]}
            onPress={() => onViewChanged('forecast')}
          >
            <Text style={[styles.menuOptionText, { color: textColor }]}>
              {translateKey.get('tob-bar-weather-conditions')}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuOption,
              { backgroundColor: activeView === 'allerts' ? btnPressed : btnBg },
              pressed && { backgroundColor: btnPressed },
            ]}
            onPress={() => onViewChanged('allerts')}
          >
            <Text style={[styles.menuOptionText, { color: textColor }]}>
              {translateKey.get('tob-bar-weather-dangers')}
            </Text>
          </Pressable>
        </View>
      </View>

      <SideSettingsMenu
        isOpen={isSideSettingsOpen}
        onClose={() => setSettingsOpen(false)}
        toggleButtonRef={settingsBtnRef}
        themeManager={themeManager}
        onLogout={() => onLogout()}
        translateKey={translateKey}
      />

      <TranslateSettingsMenu
        isOpen={isTranslateSettingsOpen}
        themeManager={themeManager}
        onClose={() => setIsTranslateSettingsOpen(false)}
        toggleButtonRef={translateBtnRef}
        onLogout={() => onLogout()}
        translateKey={translateKey}
        onLanguageChange={onLanguageChange}
      />

      <ThemeSettingsMenu
        isOpen={isThemeSettingsOpen}
        onClose={() => setIsThemeSettingsOpen(false)}
        toggleButtonRef={themeBtnRef}
        themeManager={themeManager}
        onLogout={() => onLogout()}
        translateKey={translateKey}
        onThemeChange={onThemeChange}
      />
    </>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 5,
    paddingRight: 16,
    borderBottomWidth: 1,
    zIndex: 1000,
  },
  logo: {
    height: 120,
    width: 213,
    marginLeft: -36,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginLeft: -40,
  },
  topIconButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topIcon: {
    width: 34,
    height: 34,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 140,
    borderTopWidth: 1,
    zIndex: 1000,
    justifyContent: 'center',
  },
  bottomContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 8,
  },
  menuOption: {
    flex: 1,
    minHeight: 72,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuOptionText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Platform.select({
      ios: 'Courier',
      android: 'monospace',
      default: 'monospace',
    }),
    textAlign: 'center',
  },
});