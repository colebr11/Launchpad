import { useContext, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AuthField, authStyles } from './AuthForm';
import { changeEmail, changePassword, deleteAccount, logout } from '../utils/auth';
import { SessionContext, SessionTokenContext } from '../utils/session';

const actions = [
  { id: 'email', label: 'Change Email' },
  { id: 'password', label: 'Change Password' },
  { id: 'logout', label: 'Log Out' },
  { id: 'delete', label: 'Delete Account' },
];

export default function AccountMenu() {
  const token = useContext(SessionTokenContext);
  const setSession = useContext(SessionContext);
  const [screen, setScreen] = useState(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const pending = useRef(false);

  function show(next) {
    if (pending.current) return;
    setCurrentPassword('');
    setEmail('');
    setPassword('');
    setConfirmation('');
    setMessage('');
    setError('');
    setScreen(next);
  }

  async function submit(action) {
    if (pending.current) return;
    if (action !== 'logout' && !currentPassword) {
      setError('Enter your current password.');
      return;
    }
    if (action === 'email' && !email.trim()) {
      setError('Enter your new email.');
      return;
    }
    if (action === 'password' && (password.length < 8 || !password.trim() || password !== confirmation)) {
      setError('Use at least 8 characters and make sure the new passwords match.');
      return;
    }

    pending.current = true;
    setBusy(true);
    setError('');
    try {
      if (action === 'email') {
        await changeEmail(email.trim(), currentPassword, token);
        setCurrentPassword('');
        setEmail('');
        setScreen('menu');
        setMessage('Email updated.');
        return;
      }
      if (action === 'password' || action === 'delete') {
        if (action === 'password') await changePassword(password, currentPassword, token);
        else await deleteAccount(currentPassword, token);

        // Either operation already revoked the old token on the server.
        try {
          await logout();
        } finally {
          setSession(null);
        }
        return;
      }
      await logout();
      setSession(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not complete the request. Please try again.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  const title = actions.find(({ id }) => id === screen)?.label ?? 'Account';

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => show('menu')} style={styles.trigger}>
        <Text style={styles.link}>Account</Text>
      </Pressable>
      <Modal visible={screen !== null} transparent animationType="fade" onRequestClose={() => show(null)}>
        <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.center}>
            <View style={styles.card} accessibilityViewIsModal>
              <Text accessibilityRole="header" style={styles.title}>{title}</Text>
              {screen === 'menu' ? <>
                {message ? <Text accessibilityLiveRegion="polite" style={authStyles.success}>{message}</Text> : null}
                {actions.map(({ id, label }) => (
                  <Pressable key={id} accessibilityRole="button" disabled={busy} onPress={() => id === 'logout' ? submit(id) : show(id)} style={styles.row}>
                    <Text style={id === 'delete' ? styles.danger : styles.link}>{label}</Text>
                  </Pressable>
                ))}
              </> : <>
                {screen === 'delete' ? <Text style={styles.description}>This permanently deletes your account and all of its saved applications.</Text> : null}
                {screen === 'password' ? <Text style={styles.description}>You’ll need to log in again on all devices.</Text> : null}
                <AuthField label="Current Password" icon="lock" autoComplete="current-password" maxLength={72} value={currentPassword} onChangeText={setCurrentPassword} editable={!busy} />
                {screen === 'email' ? <AuthField label="New Email" icon="email" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" value={email} onChangeText={setEmail} editable={!busy} /> : null}
                {screen === 'password' ? <>
                  <AuthField label="New Password" icon="lock" autoComplete="new-password" maxLength={72} value={password} onChangeText={setPassword} editable={!busy} />
                  <AuthField label="Confirm New Password" icon="lock" autoComplete="new-password" maxLength={72} value={confirmation} onChangeText={setConfirmation} editable={!busy} />
                </> : null}
                <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy, busy }} disabled={busy} onPress={() => submit(screen)} style={[authStyles.button, screen === 'delete' && styles.deleteButton, busy && authStyles.disabled]}>
                  <Text style={authStyles.buttonText}>{busy ? 'Please wait…' : screen === 'delete' ? 'Permanently Delete Account' : 'Save Changes'}</Text>
                </Pressable>
              </>}
              {error ? <Text accessibilityRole="alert" style={authStyles.error}>{error}</Text> : null}
              <Pressable accessibilityRole="button" disabled={busy} onPress={() => show(screen === 'menu' ? null : 'menu')} style={styles.row}>
                <Text style={styles.link}>{screen === 'menu' ? 'Close' : 'Cancel'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { minHeight: 44, justifyContent: 'center', paddingLeft: 8 },
  link: { color: '#1769D2', fontSize: 16, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.35)' },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, borderRadius: 22, padding: 20, gap: 10, backgroundColor: '#FFFFFF' },
  title: { color: '#102D52', fontSize: 22, fontWeight: '800' },
  description: { color: '#536274', fontSize: 15, lineHeight: 21 },
  row: { minHeight: 44, justifyContent: 'center' },
  danger: { color: '#A12626', fontSize: 16, fontWeight: '700' },
  deleteButton: { backgroundColor: '#A12626' },
});
