import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { LoginAuthentication } from '../WeatherAPI/LoginAuthentication';
import { RegisterView } from './RegisterView';

type LoginProps = {
  isLoginProps: boolean;
  onLoginChange: (isLoggedIn: boolean) => void;
  translateKey: Map<string, string>;
  onLoginSet?: (login: string) => void;
};

const loginVideoSource = require('../assets/login_alert.mp4');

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
    <VideoView
      player={player}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      nativeControls={false}
    />
  );
}

export function LoginView({
  isLoginProps,
  onLoginChange,
  translateKey,
  onLoginSet,
}: LoginProps) {
  const [isLogin, setIsLogin] = useState<boolean>(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isNowSubmitting, setIsNowSubmitting] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [regexError, setRegexError] = useState({ login: '', password: '' });
  const [focusedField, setFocusedField] = useState<'login' | 'password' | null>(null);

  const handleLoginButton = async () => {
    setIsNowSubmitting(true);
    try {
      const result = await LoginAuthentication(login, password);
      if (!(result.info === 'Zalogowano')) {
        setResponseMessage(result.info);
        setIsLogin(false);
        onLoginChange(false);
      } else {
        setResponseMessage('');
        setIsLogin(true);
        onLoginChange(true);
        onLoginSet?.(login);
      }
    } catch {
      setResponseMessage('Wystąpił błąd podczas logowania');
      setIsLogin(false);
      onLoginChange(false);
    } finally {
      setIsNowSubmitting(false);
    }
  };

  useEffect(() => {
    const regexLogin = /^[a-zA-Z0-9@._%+\- ]{3,15}$/;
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
    const regexPassword =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?& ])[A-Za-z\d@$!%*?& ]{8,20}$/;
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

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <LoginBackgroundVideo />
      <View style={styles.dimOverlay} pointerEvents="none" />

      <View style={styles.formWrapper}>
        <View style={styles.content}>
          <Image
            source={require('../assets/weather_allert_logo_white.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        {responseMessage ? (
          <Text style={styles.serverError}>{responseMessage}</Text>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>
            {translateKey.get('login-view-login-label')}
          </Text>
          <TextInput
            value={login}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={translateKey.get('register-login-label')}
            placeholderTextColor="rgba(255, 255, 255, 0.55)"
            style={[
              styles.input,
              focusedField === 'login' && styles.inputFocused,
              Boolean(regexError.login) && styles.inputError,
            ]}
            onFocus={() => setFocusedField('login')}
            onBlur={() => setFocusedField(null)}
            onChangeText={(text) => setLogin(text.trim())}
          />
          {regexError.login ? (
            <Text style={styles.fieldError}>{regexError.login}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>
            {translateKey.get('login-view-password-label')}
          </Text>
          <TextInput
            value={password}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            placeholder={translateKey.get('register-password-label')}
            placeholderTextColor="rgba(255, 255, 255, 0.55)"
            style={[
              styles.input,
              focusedField === 'password' && styles.inputFocused,
              Boolean(regexError.password) && styles.inputError,
            ]}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
            onChangeText={(text) => setPassword(text.trim())}
          />
          {regexError.password ? (
            <Text style={styles.fieldError}>{regexError.password}</Text>
          ) : null}
        </View>

        <Pressable
          disabled={isNowSubmitting}
          onPress={handleLoginButton}
          style={({ pressed }) => [
            styles.loginButton,
            pressed && styles.loginButtonPressed,
            isNowSubmitting && styles.buttonDisabled,
          ]}
        >
          <Text style={styles.loginButtonText}>
            {isNowSubmitting
              ? translateKey.get('login-view-login-wait-button')
              : translateKey.get('login-view-login-button')}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setIsRegisterOpen(!isRegisterOpen)}
          style={({ pressed }) => [
            styles.registerButton,
            pressed && styles.registerButtonPressed,
          ]}
        >
          <Text style={styles.registerButtonText}>
            {translateKey.get('login-view-register-button')}
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={isRegisterOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsRegisterOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <RegisterView
            isOpen={isRegisterOpen}
            translateKey={translateKey}
            onClose={() => setIsRegisterOpen(false)}
          />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 14,
  },
  container: {
    flex: 1,
    backgroundColor: '#12161f',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  dimOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  formWrapper: {
    width: '100%',
    maxWidth: 340,
    gap: 14,
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  serverError: {
    color: '#ff6b6b',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    color: '#ffffff',
    fontSize: 16,
  },
  inputFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.26)',
  },
  inputError: {
    borderColor: '#ff5252',
  },
  fieldError: {
    color: '#ff6b6b',
    fontSize: 12,
  },
  loginButton: {
    marginTop: 10,
    paddingVertical: 13,
    paddingHorizontal: 32,
    borderRadius: 50,
    backgroundColor: '#2e7d32',
    alignItems: 'center',
  },
  loginButtonPressed: {
    backgroundColor: '#37943f',
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  registerButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 50,
    backgroundColor: '#a57db1',
    alignItems: 'center',
  },
  registerButtonPressed: {
    backgroundColor: '#af98b6',
  },
  registerButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  logo: {
    height: 168,
    width: 297,
    marginBottom: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    padding: 16,
  },
});