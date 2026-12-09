import { useContext, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text } from 'react-native';

import { AuthField, AuthForm, authStyles as styles } from '../components/AuthForm';
import { login } from '../utils/auth';
import { SessionContext } from '../utils/session';

export default function LoginScreen() {
  const { created } = useLocalSearchParams();
  const setSession = useContext(SessionContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const requestInProgress = useRef(false);

  async function handleLogin() {
    if (requestInProgress.current) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Enter your email and password.');
      return;
    }

    requestInProgress.current = true;
    setSubmitting(true);
    setError('');
    try {
      const token = await login({ email: trimmedEmail, password });
      setSession(token);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not log in. Please try again.');
    } finally {
      requestInProgress.current = false;
      setSubmitting(false);
    }
  }

  return (
    <AuthForm
      title="Welcome Back"
      subtitle="Log in to Launchpad to access your saved applications."
      footer={<>
        <Text style={styles.footerText}>Don’t have an account?</Text>
        <Pressable accessibilityRole="link" disabled={submitting} onPress={() => router.replace('/signup')} style={styles.loginLink}>
          <Text style={styles.loginText}>Sign Up</Text>
        </Pressable>
      </>}
    >
      {created === '1' ? <Text accessibilityLiveRegion="polite" style={styles.success}>Your account was created. Log in to continue.</Text> : null}
      <AuthField label="Email" icon="email" placeholder="e.g. john.doe@example.com" autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={setEmail} editable={!submitting} />
      <AuthField label="Password" icon="lock" placeholder="Enter your password" autoComplete="current-password" value={password} onChangeText={setPassword} editable={!submitting} onSubmitEditing={handleLogin} />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: submitting, busy: submitting }} disabled={submitting} onPress={handleLogin} style={[styles.button, submitting && styles.disabled]}>
        <Text style={styles.buttonText}>{submitting ? 'Logging In…' : 'Log In'}</Text>
      </Pressable>
    </AuthForm>
  );
}
