import { useRef, useState } from 'react';
import type { ViewInstance } from 'react-native';
import type { LanguageCode } from '../App';
import {
  View,
  Text,
  Pressable,
  Image,
  StyleSheet,
  Platform,
} from 'react-native';
import { SideSettingsMenu } from './SideSettingsMenu';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TranslateSettingsMenu } from './TranslateSettingsMenu';

type ViewType = 'none' | 'conditions' | 'forecast' | 'allerts';

type TopMenuProps = {
  onViewChanged: (view: ViewType) => void;
  onLogout: () => void;
  translateKey: Map<string, string>;
  onLanguageChange: (code: LanguageCode) => void;
  activeView?: ViewType;
};

export function TopMenu({
  onViewChanged,
  translateKey,
  activeView = 'none',
  onLogout,
  onLanguageChange,
}: TopMenuProps) {
  const [isSideSettingsOpen, setSettingsOpen] = useState(false);
  const [isTranslateSettingsOpen, setIsTranslateSettingsOpen] = useState(false);

  const menuRef = useRef<ViewInstance | null>(null);
  const settingsBtnRef = useRef<ViewInstance | null>(null);
  const translateBtnRef = useRef<ViewInstance | null>(null);

  const insets = useSafeAreaInsets();

  return (
    <>
      <View style={[styles.topBar, { paddingTop: insets.top }]}>
        <Image
          source={require('../assets/weather_allert_logo_transparent.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.topActions}>
          <Pressable
            style={({ pressed }) => [
              styles.topIconButton,
              pressed && styles.topIconButtonPressed,
            ]}
            onPress={() => {}}
          >
            <Image
              source={require('../assets/theme_changer_transparent.png')}
              style={styles.topIcon}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            ref={translateBtnRef}
            style={({ pressed }) => [
              styles.topIconButton,
              pressed && styles.topIconButtonPressed,
            ]}
            onPress={() => {
              setIsTranslateSettingsOpen(!isTranslateSettingsOpen);
            }}
          >
            <Image
              source={require('../assets/translate_transparent.png')}
              style={styles.topIcon}
              resizeMode="contain"
            />
          </Pressable>

          <Pressable
            ref={settingsBtnRef}
            style={({ pressed }) => [
              styles.topIconButton,
              pressed && styles.topIconButtonPressed,
            ]}
            onPress={() => {
              setSettingsOpen(!isSideSettingsOpen);
            }}
          >
            <Image
              source={require('../assets/settings_transparent.png')}
              style={styles.topIcon}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom }]}>
        <View style={styles.bottomContent}>
          <Pressable
            style={({ pressed }) => [
              styles.menuOption,
              activeView === 'conditions' && styles.menuOptionActive,
              pressed && styles.menuOptionPressed,
            ]}
            onPress={() => onViewChanged('conditions')}
          >
            <Text style={styles.menuOptionText}>
              {translateKey.get('tob-bar-current-conditions')}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuOption,
              activeView === 'forecast' && styles.menuOptionActive,
              pressed && styles.menuOptionPressed,
            ]}
            onPress={() => onViewChanged('forecast')}
          >
            <Text style={styles.menuOptionText}>
              {translateKey.get('tob-bar-weather-conditions')}
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.menuOption,
              activeView === 'allerts' && styles.menuOptionActive,
              pressed && styles.menuOptionPressed,
            ]}
            onPress={() => onViewChanged('allerts')}
          >
            <Text style={styles.menuOptionText}>
              {translateKey.get('tob-bar-weather-dangers')}
            </Text>
          </Pressable>
        </View>
      </View>
      <SideSettingsMenu
        isOpen={isSideSettingsOpen} onClose={()=>setSettingsOpen(false)} toggleButtonRef={settingsBtnRef} onLogout={()=>onLogout()} translateKey={translateKey}
     />
     <TranslateSettingsMenu
                        isOpen={isTranslateSettingsOpen} onClose={()=>setIsTranslateSettingsOpen(false)} toggleButtonRef={translateBtnRef} onLogout={()=>onLogout()} translateKey={translateKey} onLanguageChange={onLanguageChange}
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
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
    backgroundColor: '#eceff3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topIconButtonPressed: {
    backgroundColor: '#cccfd6',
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
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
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
    backgroundColor: '#eceff3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuOptionActive: {
    backgroundColor: '#d5dae2',
  },
  menuOptionPressed: {
    backgroundColor: '#cccfd6',
  },
  menuOptionText: {
    color: '#373e46',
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