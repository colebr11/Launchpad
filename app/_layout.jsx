import { useEffect, useState } from 'react';
import { router, Stack } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { restoreSession } from '../utils/auth';
import { SessionContext, SessionTokenContext } from '../utils/session';

/** @param {{ tintColor?: import('react-native').ColorValue }} props */
function LaunchpadTitle({ tintColor }) {
  return <Text numberOfLines={1} style={{ color: tintColor, fontSize: 17, fontWeight: '600' }}>Launchpad</Text>;
}

const authHeader = {
  headerTitle: LaunchpadTitle,
  headerBackVisible: false,
  headerTitleAlign: /** @type {const} */ ('center'),
  headerStyle: { backgroundColor: '#1769D2' },
  headerTintColor: '#FFFFFF',
  headerShadowVisible: false,
};

export default function RootLayout() {
  const [session, setSession] = useState(null);
  const [restoring, setRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    restoreSession()
      .then((token) => { if (active) setSession(token); })
      .catch((error) => {
        if (active) setRestoreError(error instanceof Error ? error.message : 'Could not restore your session.');
      })
      .finally(() => { if (active) setRestoring(false); });

    return () => { active = false; };
  }, [attempt]);

  if (restoring || restoreError) {
    return (
      <View style={styles.sessionStatus}>
        {restoring ? <ActivityIndicator color="#1769D2" accessibilityLabel="Restoring session" /> : <>
          <Text accessibilityRole="alert" style={styles.message}>{restoreError}</Text>
          <Pressable accessibilityRole="button" style={styles.retry} onPress={() => {
            setRestoring(true);
            setRestoreError('');
            setAttempt((value) => value + 1);
          }}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </>}
      </View>
    );
  }

  return (
    <SessionTokenContext.Provider value={session}>
      <SessionContext.Provider value={setSession}>
        <Stack id="Launchpad" screenOptions={{ headerBackButtonDisplayMode: 'default', headerBackTitleStyle: { fontSize: 14 } }}>
          <Stack.Protected guard={!session}>
            <Stack.Screen name="login" options={{ ...authHeader, title: 'Log In' }} />
            <Stack.Screen name="signup" options={{ ...authHeader, title: 'Sign Up' }} />
          </Stack.Protected>
          <Stack.Protected guard={!!session}>
            <Stack.Screen name="index" options={{ title: 'Home', headerShown: false }} />
            <Stack.Screen name="applications" options={{
              title: 'Applications',
              headerTitle: LaunchpadTitle,
              headerStyle: { backgroundColor: '#1769D2' },
              headerTintColor: '#FFFFFF',
              headerShadowVisible: false,
              headerRight: () => (
                <Pressable accessibilityRole="button" accessibilityLabel="Add application" onPress={() => router.push('/add')} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#FFFFFF', fontSize: 30 }}>＋</Text>
                </Pressable>
              ),
            }} />
            <Stack.Screen name="add" options={{ title: 'Add Application', headerTitle: LaunchpadTitle, headerStyle: { backgroundColor: '#1769D2' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
            <Stack.Screen name="application/[id]" options={{ title: 'Application Details', headerStyle: { backgroundColor: '#1769D2' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
            <Stack.Screen name="edit/[id]" options={{ title: 'Edit Application', headerStyle: { backgroundColor: '#1769D2' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
          </Stack.Protected>
        </Stack>
      </SessionContext.Provider>
    </SessionTokenContext.Provider>
  );
}

const styles = StyleSheet.create({
  sessionStatus: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#FFF8F0' },
  message: { color: '#102D52', textAlign: 'center', fontSize: 16 },
  retry: { minHeight: 44, justifyContent: 'center', marginTop: 8 },
  retryText: { color: '#1769D2', fontWeight: '700', fontSize: 16 },
});
