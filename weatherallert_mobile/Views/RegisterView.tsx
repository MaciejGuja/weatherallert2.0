import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  StyleSheet,
} from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { RegisterAuthentication } from '../WeatherAPI/RegisterAutentication';

type RegisterProps = {
  isOpen: boolean;
  translateKey: Map<string, string>;
  onClose?: () => void;
};

const loginVideoSource = require('../assets/register_video_trimmed.mp4');

function LoginBackgroundVideo() {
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

  return (
    <View style={styles.videoWrapper} pointerEvents="none">
      <VideoView
        player={player}
        style={styles.video}
        contentFit="cover"
        nativeControls={false}
      />
    </View>
  );
}

export function RegisterView({ isOpen, translateKey, onClose }: RegisterProps) {
  const [responseMessage, setResponseMessage] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [cardSize, setCardSize] = useState({ width: 0, height: 0 });
  const [regexError, setRegexError] = useState({ login: '', password: '' });

  const regexLogin = /^[a-zA-Z0-9@._%+\- ]{3,15}$/;
  const regexPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?& ])[A-Za-z\d@$!%*?& ]{8,20}$/;

  const handleRegisterButton = async () => {
    if (regexLogin.test(login) && regexPassword.test(password)) {
      const result = await RegisterAuthentication(login, password);
      if (!(result.info === 'Zarejestrowano')) {
        setResponseMessage(result.info);
        setIsRegister(false);
      } else {
        setResponseMessage('Pomyślnie zarejetrowano');
        setIsRegister(true);
      }
    }
  };

  useEffect(() => {
    if (login.length > 0 && !regexLogin.test(login)) {
      setRegexError({
        login: 'Login musi mieć od 3 do 15 znaków',
        password: regexError.password,
      });
    } else {
      setRegexError({
        login: '',
        password: regexError.password,
      });
    }
  }, [login]);

  useEffect(() => {
    if (password.length > 0 && !regexPassword.test(password)) {
      setRegexError({
        login: regexError.login,
        password:
          'Hasło musi mieć od 8 do 20 znaków, zawierać małą litere, dużą litere, cyfrę oraz znak specjalny',
      });
    } else {
      setRegexError({
        login: regexError.login,
        password: '',
      });
    }
  }, [password]);

  if (!isOpen) return null;

  return (
    <View style={styles.backdrop}>
      <View
        style={styles.card}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          setCardSize({ width, height });
        }}
      >
        <LoginBackgroundVideo />
        <View style={styles.dimOverlay} pointerEvents="none" />

        <Pressable
          accessibilityLabel="Zamknij"
          onPress={() => onClose?.()}
          style={({ pressed }) => [
            styles.closeButton,
            pressed && styles.closeButtonPressed,
          ]}
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </Pressable>

        <View style={styles.content}>
          <Image
            source={require('../assets/weather_allert_logo_white.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <View style={styles.formColumn}>
            {responseMessage ? (
              <Text
                style={[
                  styles.responseText,
                  { color: isRegister ? '#4caf50' : '#ff5252' },
                ]}
              >
                {responseMessage}
              </Text>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                {translateKey.get('register-login-label')}
              </Text>
              <TextInput
                value={login}
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="rgba(255, 255, 255, 0.55)"
                style={[
                  styles.input,
                  regexError.login ? styles.inputError : styles.inputNormal,
                ]}
                onChangeText={(text) => setLogin(text.trim())}
              />
              {regexError.login ? (
                <Text style={styles.errorText}>{regexError.login}</Text>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>
                {translateKey.get('register-password-label')}
              </Text>
              <TextInput
                value={password}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                placeholderTextColor="rgba(255, 255, 255, 0.55)"
                style={[
                  styles.input,
                  regexError.password ? styles.inputError : styles.inputNormal,
                ]}
                onChangeText={(text) => setPassword(text.trim())}
              />
              {regexError.password ? (
                <Text style={styles.errorText}>{regexError.password}</Text>
              ) : null}
            </View>

            <View style={styles.submitWrapper}>
              <Pressable
                onPress={handleRegisterButton}
                style={({ pressed }) => [
                  styles.submitButton,
                  pressed && styles.submitButtonPressed,
                ]}
              >
                <Text style={styles.submitButtonText}>
                  {translateKey.get('login-view-register-button')}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 0,
    aspectRatio: 2 / 3,
    overflow: 'hidden',
    backgroundColor: 'rgba(18, 22, 31, 0.86)',
    elevation: 8,
  },
  dimOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    zIndex: 20,
  },
  closeButtonPressed: {
    backgroundColor: '#ff5252',
  },
  closeButtonText: {
    color: '#ffffff',
    fontSize: 12,
    lineHeight: 14,
  },
  content: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 14,
  },
  logo: {
    height: 112,
    width: 198,
    marginBottom: 6,
  },
  formColumn: {
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  responseText: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
  },
  fieldGroup: {
    width: '100%',
    gap: 4,
  },
  label: {
    fontWeight: '500',
    fontSize: 16,
    color: '#ffffff',
  },
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    color: '#ffffff',
    fontSize: 16,
  },
  inputNormal: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  inputError: {
    borderColor: '#ff5252',
  },
  errorText: {
    color: '#ff5252',
    fontSize: 11,
  },
  submitWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
  },
  submitButton: {
    paddingVertical: 12,
    paddingHorizontal: 36,
    backgroundColor: '#a57db1',
    borderRadius: 50,
    elevation: 4,
  },
  submitButtonPressed: {
    backgroundColor: '#af98b6',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  videoWrapper: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
});