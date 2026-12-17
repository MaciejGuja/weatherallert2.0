import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Modal,
  StyleSheet,
  Image,
  ScrollView,
  type ImageSourcePropType,
} from 'react-native';
import type { ViewInstance } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { ChangePasswordAuthentication } from '../WeatherAPI/ChangePasswordAuthentication';

const loginVideoSource = require('../assets/register_video_modal.mp4');

const LOGO_MAP: Record<string, ImageSourcePropType> = {
  '/weather_allert_logo_transparent.png': require('../assets/weather_allert_logo_transparent.png'),
  '/weather_allert_logo_white.png': require('../assets/weather_allert_logo_white.png'),
  '/weather_allert_logo_olive.png': require('../assets/weather_allert_logo_olive.png'),
};

type SideSettingsProps = {
  isOpen: boolean;
  onClose: () => void;
  toggleButtonRef: RefObject<ViewInstance | null>;
  onLogout: () => void;
  translateKey: Map<string, string>;
  themeManager: Map<string, string>;
};

export function SideSettingsMenu({
  isOpen,
  onClose,
  onLogout,
  translateKey,
  themeManager,
}: SideSettingsProps) {
  const menuRef = useRef<ViewInstance | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [myAccount, setMyAccount] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);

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
          styles.sideMenu,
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
          onPress={() => setMyAccount(true)}
        >
          <Text style={[styles.btnPrimaryText, { color: btnText }]}>
            {translateKey.get('side-menu-my-account')}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && { backgroundColor: menuPressed },
          ]}
          onPress={() => setIsContactOpen(true)}
        >
          <Text style={[styles.btnPrimaryText, { color: btnText }]}>
            {translateKey.get('side-menu-contact')}
          </Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.btnPrimary,
            pressed && { backgroundColor: menuPressed },
          ]}
          onPress={() => onLogout()}
        >
          <Text style={[styles.btnPrimaryText, { color: btnText }]}>
            {translateKey.get('side-menu-logout')}
          </Text>
        </Pressable>
      </View>

      {myAccount && (
        <MyConto onClose={() => setMyAccount(false)} translateKey={translateKey} themeManager={themeManager} />
      )}

      {isContactOpen && (
        <Contakt onClose={() => setIsContactOpen(false)} translateKey={translateKey} themeManager={themeManager} />
      )}
    </>
  );
}

export function Contakt({
    onClose,
    translateKey,
    themeManager,
}: {
    onClose: () => void;
    translateKey: Map<string, string>;
    themeManager: Map<string, string>;
}) {
    const cardBg = themeManager?.get('theme-mobile-theme-menu-bg') ?? '#f8f9fa';
    const textColor = themeManager?.get('theme-mobile-text-primary') ?? '#373e46';
    const divider = themeManager?.get('theme-modal-divider') ?? '#e0e0e0';
    const logoSrc = LOGO_MAP[themeManager?.get('theme-logo') ?? ''] ?? require('../assets/weather_allert_logo_transparent.png');

    return (
        <Modal
            transparent
            visible
            animationType="fade"
            onRequestClose={onClose}
            statusBarTranslucent
        >
            <View style={styles.contactBackdrop}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

                <View style={[styles.contactCard, { backgroundColor: cardBg }]}>
                    <Pressable
                        style={styles.contactClose}
                        onPress={onClose}
                        accessibilityLabel="Zamknij"
                    >
                        <Text style={styles.contactCloseText}>✕</Text>
                    </Pressable>

                    <ScrollView
                        style={styles.contactScroll}
                        contentContainerStyle={styles.contactContent}
                        showsVerticalScrollIndicator={false}
                    >
                        <Image
                            source={logoSrc}
                            style={styles.contactLogo}
                            resizeMode="contain"
                        />

                        <View style={styles.contactSection}>
                            <Text style={[styles.contactLabel, { color: textColor }]}>
                                {translateKey.get('side-menu-contact-mail')}
                            </Text>
                            <Text style={[styles.contactValue, { color: textColor }]}>
                                mg311313@student.polsl.pl
                            </Text>

                            <Text style={[styles.contactLabel, { color: textColor }]}>
                                {translateKey.get('side-menu-contact-phone')}
                            </Text>
                            <Text style={[styles.contactValue, { color: textColor }]}>
                                +48 667 055 095
                            </Text>

                            <Text style={[styles.contactLabel, { color: textColor }]}>
                                {translateKey.get('side-menu-contact-album')}
                            </Text>
                            <Text style={[styles.contactValue, { color: textColor }]}>
                                311313
                            </Text>
                        </View>

                        <View style={[styles.contactDivider, { backgroundColor: divider }]} />

                        <View style={styles.contactSection}>
                            <Text style={[styles.contactTitle, { color: textColor }]}>
                                {translateKey.get('side-menu-contact-about')}
                            </Text>
                            <Text style={[styles.contactAboutText, { color: textColor }]}>
                                {translateKey.get('side-menu-contact-app-info')}
                            </Text>
                        </View>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

export function MyConto({
  onClose,
  translateKey,
  themeManager,
}: {
  onClose: () => void;
  translateKey: Map<string, string>;
  themeManager: Map<string, string>;
}) {
  const [responseMessage, setResponseMessage] = useState('');
  const [actualPassword, setActualPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPassword2, setNewPassword2] = useState('');
  const [isChanged, setIsChanged] = useState<boolean>(false);
  const [regexError, setRegexError] = useState({
    actualPassword: '',
    newPassword: '',
    newPassword2: '',
  });

  const overlay = themeManager?.get('theme-bg-overlay') ?? 'rgba(0, 0, 0, 0.45)';
  const accent = themeManager?.get('theme-accent-primary') ?? '#a57db1';
  const accentPressed = themeManager?.get('theme-accent-primary-pressed') ?? '#af98b6';
  const logoSrc = LOGO_MAP[themeManager?.get('theme-logo') ?? ''] ?? require('../assets/weather_allert_logo_white.png');

  const player = useVideoPlayer(loginVideoSource, (p) => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  useEffect(() => {
    player.loop = true;
    player.muted = true;
    player.play();
  }, [player]);

  const regexPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?& ])[A-Za-z\d@$!%*?& ]{8,20}$/;

  const handleChangePassword = async () => {
    if (
      regexPassword.test(actualPassword) &&
      regexPassword.test(newPassword) &&
      regexPassword.test(newPassword2)
    ) {
      if (newPassword === newPassword2) {
        const result = await ChangePasswordAuthentication(
          actualPassword,
          newPassword
        );
        if (!(result.info === 'Zmieniono Hasło')) {
          setResponseMessage(result.info);
          setIsChanged(false);
        } else {
          setResponseMessage(result.info);
          setIsChanged(true);
        }
      } else {
        setIsChanged(false);
        setResponseMessage('Wpisz poprawnie obydwa hasła');
      }
    }
  };

  useEffect(() => {
    if (actualPassword.length > 0 && !regexPassword.test(actualPassword)) {
      setRegexError({
        actualPassword:
          'Hasło musi mieć od 8 do 20 znaków, zawierać małą litere, dużą litere, cyfrę oraz znak specjalny',
        newPassword: regexError.newPassword,
        newPassword2: regexError.newPassword2,
      });
    } else {
      setRegexError({
        actualPassword: '',
        newPassword: regexError.newPassword,
        newPassword2: regexError.newPassword2,
      });
    }
  }, [actualPassword]);

  useEffect(() => {
    if (newPassword.length > 0 && !regexPassword.test(newPassword)) {
      setRegexError({
        actualPassword: regexError.actualPassword,
        newPassword:
          'Hasło musi mieć od 8 do 20 znaków, zawierać małą litere, dużą litere, cyfrę oraz znak specjalny',
        newPassword2: regexError.newPassword2,
      });
    } else {
      setRegexError({
        actualPassword: regexError.actualPassword,
        newPassword: '',
        newPassword2: regexError.newPassword2,
      });
    }
  }, [newPassword]);

  useEffect(() => {
    if (newPassword2.length > 0 && !regexPassword.test(newPassword2)) {
      setRegexError({
        actualPassword: regexError.actualPassword,
        newPassword: regexError.newPassword,
        newPassword2:
          'Hasło musi mieć od 8 do 20 znaków, zawierać małą litere, dużą litere, cyfrę oraz znak specjalny',
      });
    } else {
      setRegexError({
        actualPassword: regexError.actualPassword,
        newPassword: regexError.newPassword,
        newPassword2: '',
      });
    }
  }, [newPassword2]);

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={[styles.modalBackdrop, { backgroundColor: overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.contoBox}>
          <View style={styles.videoWrapper} pointerEvents="none">
            <VideoView
              player={player}
              style={styles.video}
              contentFit="cover"
              nativeControls={false}
            />
          </View>
          <View style={styles.contoDim} pointerEvents="none" />

          <Pressable
            style={styles.closeButton}
            onPress={onClose}
            accessibilityLabel="Zamknij"
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </Pressable>

          <View style={styles.contoContent}>
            <Image
              source={logoSrc}
              style={styles.contoLogo}
              resizeMode="contain"
            />

            <View style={styles.formColumn}>
              {responseMessage ? (
                <Text
                  style={[
                    styles.responseText,
                    { color: isChanged ? '#4caf50' : '#ff5252' },
                  ]}
                >
                  {responseMessage}
                </Text>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{translateKey.get("side-menu-acutual-password")}</Text>
                <TextInput
                  value={actualPassword}
                  secureTextEntry
                  style={[
                    styles.input,
                    regexError.actualPassword && styles.inputError,
                  ]}
                  onChangeText={(text) => setActualPassword(text.trim())}
                />
                {regexError.actualPassword ? (
                  <Text style={styles.errorText}>
                    {regexError.actualPassword}
                  </Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{translateKey.get("side-menu-new-password")}</Text>
                <TextInput
                  value={newPassword}
                  secureTextEntry
                  style={[
                    styles.input,
                    regexError.newPassword && styles.inputError,
                  ]}
                  onChangeText={(text) => setNewPassword(text.trim())}
                />
                {regexError.newPassword ? (
                  <Text style={styles.errorText}>
                    {regexError.newPassword}
                  </Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>{translateKey.get("side-menu-repeat-new-password")}</Text>
                <TextInput
                  value={newPassword2}
                  secureTextEntry
                  style={[
                    styles.input,
                    regexError.newPassword2 && styles.inputError,
                  ]}
                  onChangeText={(text) => setNewPassword2(text.trim())}
                />
                {regexError.newPassword2 ? (
                  <Text style={styles.errorText}>
                    {regexError.newPassword2}
                  </Text>
                ) : null}
              </View>

              <View style={styles.submitWrapper}>
                <Pressable
                  style={({ pressed }) => [
                    styles.submitButton,
                    { backgroundColor: pressed ? accentPressed : accent },
                  ]}
                  onPress={handleChangePassword}
                >
                  <Text style={styles.submitButtonText}>{translateKey.get("side-menu-change-password")}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
    contactBackdrop: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
    },
    contactCard: {
        width: '86%',
        maxWidth: 420,
        height: '78%',
        borderRadius: 16,
        overflow: 'hidden',
    },
    contactClose: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        borderRadius: 14,
        zIndex: 20,
    },
    contactCloseText: {
        color: '#ffffff',
        fontSize: 14,
        lineHeight: 14,
    },
    contactScroll: {
        flex: 1,
    },
    contactContent: {
        paddingTop: 44,
        paddingHorizontal: 24,
        paddingBottom: 28,
        alignItems: 'center',
    },
    contactLogo: {
        width: 160,
        height: 90,
        marginBottom: 20,
    },
    contactSection: {
        width: '100%',
        alignItems: 'center',
    },
    contactLabel: {
        fontSize: 12,
        fontWeight: '700',
        marginTop: 10,
        textAlign: 'center',
    },
    contactValue: {
        fontSize: 15,
        marginTop: 2,
        textAlign: 'center',
    },
    contactDivider: {
        width: '100%',
        height: 1,
        marginVertical: 18,
    },
    contactTitle: {
        fontSize: 17,
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    contactAboutText: {
        fontSize: 13,
        lineHeight: 19,
        textAlign: 'center',
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.15)',
        zIndex: 1500,
    },
    sideMenu: {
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
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnPrimaryText: {
        fontSize: 15,
        fontWeight: '500',
    },
    modalBackdrop: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeButton: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        borderRadius: 14,
        zIndex: 20,
    },
    closeButtonText: {
        color: 'white',
        fontSize: 14,
        lineHeight: 14,
    },
    contoBox: {
        width: '86%',
        maxWidth: 400,
        aspectRatio: 2 / 3,
        overflow: 'hidden',
        borderRadius: 16,
        backgroundColor: 'rgba(18, 22, 31, 0.86)',
        elevation: 8,
    },
    videoWrapper: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
        borderRadius: 16,
        zIndex: 0,
    },
    video: {
        width: '100%',
        height: '100%',
    },
    contoDim: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        zIndex: 1,
    },
    contoContent: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        zIndex: 2,
    },
    contoLogo: {
        height: 90,
        width: 160,
        marginBottom: 6,
    },
    formColumn: {
        width: '100%',
        maxWidth: 320,
        gap: 12,
    },
    fieldGroup: {
        width: '100%',
        gap: 4,
    },
    label: {
        fontWeight: '500',
        fontSize: 15,
        color: 'white',
    },
    input: {
        width: '100%',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        color: 'white',
        fontSize: 15,
    },
    inputError: {
        borderColor: '#ff5252',
    },
    errorText: {
        color: '#ff5252',
        fontSize: 10,
    },
    responseText: {
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '700',
    },
    submitWrapper: {
        width: '100%',
        alignItems: 'center',
        marginTop: 8,
    },
    submitButton: {
        paddingVertical: 12,
        paddingHorizontal: 36,
        borderRadius: 50,
        elevation: 4,
    },
    submitButtonText: {
        color: 'white',
        fontSize: 17,
        fontWeight: '700',
    },
});