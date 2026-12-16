import { useRef } from 'react';
import type { RefObject } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';
import type { ViewInstance } from 'react-native';
import type { LanguageCode } from '../App';

type TranslateSettingsProps = {
  isOpen: boolean;
  onClose: () => void;
  toggleButtonRef: RefObject<ViewInstance | null>;
  onLogout: () => void;
  translateKey: Map<string, string>;
  onLanguageChange: (code: LanguageCode) => void;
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
}: TranslateSettingsProps) {
  const menuRef = useRef<ViewInstance | null>(null);

  const handleLanguage = (code: LanguageCode) => {
    onLanguageChange(code);
  };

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
            transform: [{ translateX: isOpen ? 0 : 300 }],
          },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && styles.btnPrimaryPressed,
          ]}
          onPress={() => handleLanguage('pl')}
        >
          <FlagPL />
          <Text style={styles.btnLanguageText}>
            {translateKey.get('translate-menu-polish')}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && styles.btnPrimaryPressed,
          ]}
          onPress={() => handleLanguage('en')}
        >
          <FlagGB />
          <Text style={styles.btnLanguageText}>
            {translateKey.get('translate-menu-english')}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && styles.btnPrimaryPressed,
          ]}
          onPress={() => handleLanguage('de')}
        >
          <FlagDE />
          <Text style={styles.btnLanguageText}>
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
    backgroundColor: '#f8f9fa',
    zIndex: 1501,
    borderRadius: 12,
    shadowColor: '#000',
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
  btnPrimaryPressed: {
    backgroundColor: '#cccfd6',
  },
  btnLanguageText: {
    color: '#373e46',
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