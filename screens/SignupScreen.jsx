import { useRef, useState } from 'react';
import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { AuthField, AuthForm, authStyles as styles } from '../components/AuthForm';
import { signup } from '../utils/auth';

export default function SignupScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const requestInProgress = useRef(false);

  async function handleSignup() {
    if (requestInProgress.current) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter your name and a valid email address.');
      return;
    }
    if (password.length < 8 || !password.trim()) {
      setError('Use at least 8 characters for your password.');
      return;
    }
    if (password !== confirmation) {
      setError('Your passwords do not match.');
      return;
    }

    requestInProgress.current = true;
    setSubmitting(true);
    setError('');
    try {
      await signup({ name: trimmedName, email: trimmedEmail, password });
      router.replace({ pathname: '/login', params: { created: '1' } });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not create your account. Please try again.');
    } finally {
      requestInProgress.current = false;
      setSubmitting(false);
    }
  }

  const editable = !submitting;
  return (
    <AuthForm
      title="Create an Account"
      subtitle="Sign up for Launchpad to start tracking your job applications."
      footer={<>
        <Text style={styles.footerText}>Already have an account?</Text>
        <Pressable accessibilityRole="link" disabled={submitting} onPress={() => router.replace('/login')} style={styles.loginLink}>
          <Text style={styles.loginText}>Log In</Text>
        </Pressable>
      </>}
    >
      <AuthField label="Name" icon="person" placeholder="e.g. John Doe" autoComplete="name" autoCapitalize="words" value={name} onChangeText={setName} editable={editable} maxLength={100} />
      <AuthField label="Email" icon="email" placeholder="e.g. john.doe@example.com" autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={setEmail} editable={editable} />
      <AuthField label="Password" icon="lock" placeholder="Create a password" autoComplete="new-password" value={password} onChangeText={setPassword} editable={editable} maxLength={72} />
      <AuthField label="Confirm Password" icon="lock" placeholder="Re-enter your password" autoComplete="new-password" value={confirmation} onChangeText={setConfirmation} editable={editable} maxLength={72} />

      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: !editable, busy: submitting }} disabled={!editable} onPress={handleSignup} style={[styles.button, !editable && styles.disabled]}>
        <Text style={styles.buttonText}>{submitting ? 'Signing Up…' : 'Sign Up'}</Text>
      </Pressable>
    </AuthForm>
  );
}
