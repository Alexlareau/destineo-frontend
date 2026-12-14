import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { singUp, singIn } from '@/services/auth';
import { getPassworddRules } from '@/services/password-validation';
import { useTranslation } from 'react-i18next';
import { SymbolView } from 'expo-symbols';

type Option = 'signIn' | 'signUp';

export default function ConnexionPage() {
    const { t } = useTranslation('auth');

    const [trackWidth, setTrackWidth] = useState(0);
    const optionWidth = Math.max(0, (trackWidth - 8) / 2);
  const [option, setOption] = useState<Option>('signIn');
  const slide = useRef(new Animated.Value(0)).current;

  function choisirOption(nouvelleOption: Option) {
    setOption(nouvelleOption);

    Animated.spring(slide, {
      toValue: nouvelleOption === 'signIn' ? 0 : 1,
      useNativeDriver: true,
      tension: 100,
      friction: 12,
    }).start();
  }

  const translationX = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [0, optionWidth],
  });

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={{ flex: 1}}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <ThemedView style={styles.heroSection}>
            <View
              style={styles.slider}
              onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
            >
              <Animated.View
                style={[
                  styles.indicator,
                  { width: optionWidth, transform: [{ translateX: translationX }] },
                ]}
              />

              <Pressable
                style={styles.option}
                onPress={() => choisirOption('signIn')}
              >
                <Text style={styles.label}>{t('singIn')}</Text>
              </Pressable>

              <Pressable
                style={styles.option}
                onPress={() => choisirOption('signUp')}
              >
                <Text style={styles.label}>{t('signUp')}</Text>
              </Pressable>
            </View>

            {/* Display the form based on the selected option */}
            {option === 'signIn' ? <SignIn /> : <SignUp />}    
          </ThemedView>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

function SignIn() {
  const { t } = useTranslation('auth');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSingIn() {
    setErrorMessage('');

    try {
      await singIn({ username, password });
      router.replace('/');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'An error occurred during sign-in.',
      );
    }
  }

  return (
    <View style={styles.form}>
      <Text style={styles.titleForm}>
        {t('conenxionForm')}
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.labelForm}>{t('username')}</Text>
        <TextInput
          style={styles.input}
          placeholder={t('placeholderUsername')}
          placeholderTextColor="#6B7280"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.labelForm}>{t('password')}</Text>
        <View style={styles.passwordInputWrap}>
          <TextInput
            style={styles.input}
            placeholder={t('placeholderPassword')}
            placeholderTextColor="#6B7280"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="current-password"
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowPassword(visible => !visible)}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? t('hidePassword') : t('showPassword')
            }
          >
            <SymbolView
              name={{
                ios: showPassword ? 'eye.slash' : 'eye',
                android: showPassword ? 'visibility_off' : 'visibility',
                web: showPassword ? 'visibility_off' : 'visibility',
              }}
              size={22}
              tintColor="#6B7280"
            />
          </Pressable>
        </View>
      </View>

      <Pressable
        style={styles.button}
        onPress={handleSingIn}
      >
        <Text style={styles.buttonText}>
          {t('singIn')}
        </Text>
      </Pressable>
    </View>
  );
}

function SignUp() {
  const { t } = useTranslation('auth');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const passwordMatch = password === confirmPassword;
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const passwordRules = getPassworddRules(password);
  const passwordValid = passwordRules.every(rule => rule.valid);


  async function handleSingUp() {
    setErrorMessage('');

    try {
      if (!passwordMatch) {
        setErrorMessage(t('passwordsMismatch'));
        return;
      }

      if (!passwordValid) {
        setErrorMessage(t('passwordInvalid'));
        return;
      }

      await singUp({ username, email, password });
      router.replace('/');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'An error occurred during sign-up.',
      );
    }
  }

  return (
    <View style={styles.form}>
      <Text style={styles.titleForm}>
        {t('registerForm')}
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.labelForm}>{t('email')}</Text>
        <TextInput
        style={styles.input}
        placeholder={t('placeholderEmail')}
        placeholderTextColor="#6B7280"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.labelForm}>{t('username')}</Text>
        <TextInput
        style={styles.input}
        placeholder={t('placeholderUsername')}
        placeholderTextColor="#6B7280"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.labelForm}>{t('password')}</Text>
        <View style={styles.passwordInputWrap}>
          <TextInput
          style={styles.input}
          placeholder={t('placeholderPassword')}
          placeholderTextColor="#6B7280"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          autoComplete="new-password"
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowPassword(visible => !visible)}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? t('hidePassword') : t('showPassword')
            }
          >
            <SymbolView
              name={{
                ios: showPassword ? 'eye.slash' : 'eye',
                android: showPassword ? 'visibility_off' : 'visibility',
                web: showPassword ? 'visibility_off' : 'visibility', 
               }}
               size={22}
              tintColor="#6B7280"
            />
          </Pressable>
        </View>
        {passwordRules.map(rule => (
          <Text
            key={rule.id}
            style={{ color: rule.valid ? '#15803D' : '#6B7280'}}
          >
            {rule.label}
          </Text>
        ))}
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.labelForm}>{t('confirmPassword')}</Text>
        <View style={styles.passwordInputWrap}>
          <TextInput
            style={styles.input}
            placeholder={t('placeholderPassword')}
            placeholderTextColor="#6B7280"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            autoComplete="current-password"
          />

          <Pressable
            style={styles.eyeButton}
            onPress={() => setShowConfirmPassword(visible => !visible)}
            accessibilityRole="button"
            accessibilityLabel={
              showConfirmPassword ? t('hidePassword') : t('showPassword')
            }
          >
            <SymbolView
              name={{
                ios: showConfirmPassword ? 'eye.slash' : 'eye',
                android: showConfirmPassword ? 'visibility_off' : 'visibility',
                web: showConfirmPassword ? 'visibility_off' : 'visibility',
              }}
              size={22}
              tintColor="#6B7280"
            />
          </Pressable>
        </View>
      </View>

      {confirmPassword.length > 0 && !passwordMatch && (
        <Text style={{ color: '#B91C1C' }}>{t('samePassword')}</Text>
      )}

      <Pressable
        style={styles.button}
        onPress={handleSingUp}
      >
        <Text style={styles.buttonText}>
          {t('signUp')}
        </Text>
      </Pressable>
      {errorMessage ? <Text>{errorMessage}</Text> : null}
      {/* Formulaire to connect */}
    </View>
  );
}


const styles = StyleSheet.create({
  // Conteneur principal
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  // Zone sécurisée
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
  },

  // Section principale
  heroSection: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.two,
  },

  // Sélecteur connexion / inscription
  slider: {
    width: '100%',
    maxWidth: "85%",
    height: "6%",
    alignSelf: 'center',
    flexDirection: 'row',
    position: 'relative',
    padding: 4,
    borderRadius: 26,
    backgroundColor: '#D1D5DB',
    overflow: 'hidden',
  },

  // Indicateur animé
  indicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#9CA3AF',
  },

  // Options du sélecteur
  option: {
    flex: 1,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },

  // Formulaire
  form: {
    width: '90%',
    maxWidth: "85%",
    gap: 10,
    paddingVertical: Spacing.two,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10,
  },

  // Groupes de champs
  inputGroup: {
    width: '100%',
    gap: 8,
  },

  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },

  // Bouton de connexion
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  labelForm: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  titleForm: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.three,
  },

  passwordInputWrap: {
    width: '100%',
    justifyContent: 'center',
  },

  eyeButton: {
    position: 'absolute',
    right: 4,
    width: 44,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
