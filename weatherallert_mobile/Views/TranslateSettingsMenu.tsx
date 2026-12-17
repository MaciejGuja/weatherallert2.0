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
import type { LanguageCode } from '../App';

type TranslateSettingsProps = {
  isOpen: boolean;
  onClose: () => void;
  toggleButtonRef: RefObject<ViewInstance | null>;
  onLogout: () => void;
  translateKey: Map<string, string>;
  onLanguageChange: (code: LanguageCode) => void;
  themeManager: Map<string, string>;
};

type FlagProps = {
  width?: number;
  height?: number;
};

function FlagPL({ width = 24, height = 16 }: FlagProps) {
  return (
    <View style={[styles.flag, { width, height }]}>
      <View style={[styles.flagHalf, { backgroundColor: '#ffffff' }]} />
      <View style={[styles.flagHalf, { backgroundColor: '#dc143c' }]} />
    </View>
  );
}

function FlagGB({ width = 24, height = 16 }: FlagProps) {
  return (
    <View style={[styles.flag, { width, height, backgroundColor: '#012169' }]}>
      <View
        style={[
          styles.gbDiagWhite,
          { transform: [{ rotate: '45deg' }] },
        ]}
      />
      <View
        style={[
          styles.gbDiagWhite,
          { transform: [{ rotate: '-45deg' }] },
        ]}
      />
      <View
        style={[
          styles.gbDiagRed,
          { transform: [{ rotate: '45deg' }] },
        ]}
      />
      <View
        style={[
          styles.gbDiagRed,
          { transform: [{ rotate: '-45deg' }] },
        ]}
      />
      <View style={styles.gbHorizontalWhite} />
      <View style={styles.gbVerticalWhite} />
      <View style={styles.gbHorizontalRed} />
      <View style={styles.gbVerticalRed} />
    </View>
  );
}

function FlagDE({ width = 24, height = 16 }: FlagProps) {
  return (
    <View style={[styles.flag, { width, height }]}>
      <View style={[styles.flagThird, { backgroundColor: '#000000' }]} />
      <View style={[styles.flagThird, { backgroundColor: '#dd0000' }]} />
      <View style={[styles.flagThird, { backgroundColor: '#ffce00' }]} />
    </View>
  );
}

export function TranslateSettingsMenu({
  isOpen,
  onClose,
  translateKey,
  onLanguageChange,
  themeManager,
}: TranslateSettingsProps) {
  const menuRef = useRef<ViewInstance | null>(null);

  const handleLanguage = (code: LanguageCode) => {
    onLanguageChange(code);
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
          onPress={() => handleLanguage('pl')}
        >
          <FlagPL />
          <Text style={[styles.btnLanguageText, { color: btnText }]}>
            {translateKey.get('translate-menu-polish')}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && { backgroundColor: menuPressed },
          ]}
          onPress={() => handleLanguage('en')}
        >
          <FlagGB />
          <Text style={[styles.btnLanguageText, { color: btnText }]}>
            {translateKey.get('translate-menu-english')}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && { backgroundColor: menuPressed },
          ]}
          onPress={() => handleLanguage('de')}
        >
          <FlagDE />
          <Text style={[styles.btnLanguageText, { color: btnText }]}>
            {translateKey.get('translate-menu-german')}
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
  flag: {
    borderRadius: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.25)',
    overflow: 'hidden',
    flexShrink: 0,
  },
  flagHalf: {
    flex: 1,
    width: '100%',
  },
  flagThird: {
    flex: 1,
    width: '100%',
  },
  gbDiagWhite: {
    position: 'absolute',
    width: '140%',
    height: '22%',
    left: '-20%',
    top: '39%',
    backgroundColor: '#ffffff',
  },
  gbDiagRed: {
    position: 'absolute',
    width: '140%',
    height: '12%',
    left: '-20%',
    top: '44%',
    backgroundColor: '#c8102e',
  },
  gbHorizontalWhite: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '38%',
    height: '24%',
    backgroundColor: '#ffffff',
  },
  gbVerticalWhite: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '38%',
    width: '24%',
    backgroundColor: '#ffffff',
  },
  gbHorizontalRed: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '43%',
    height: '14%',
    backgroundColor: '#c8102e',
  },
  gbVerticalRed: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '43%',
    width: '14%',
    backgroundColor: '#c8102e',
  },
});