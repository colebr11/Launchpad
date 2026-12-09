import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import AddApplicationScreen from './AddApplicationScreen';
import { getAccountApplication } from '../utils/storage';

import { SessionTokenContext } from '../utils/session';

export default function EditApplicationScreen({ id }) {
  const token = useContext(SessionTokenContext);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  function retryLoad() {
    setLoading(true);
    setError(false);
    setRetry((value) => value + 1);
  }

  useEffect(() => {
    let active = true;
    getAccountApplication(id, token).then((record) => {
      if (active) setApplication(record);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id, token, retry]);

  if (!loading && !error && application) return <AddApplicationScreen initialApplication={application} />;

  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator color="#1769D2" /> : <>
        <Text style={styles.message}>{error ? 'Could not load this application.' : 'This application is no longer available.'}</Text>
        {error && <Pressable accessibilityRole="button" onPress={retryLoad} style={styles.button}><Text style={styles.link}>Try again</Text></Pressable>}
        <Link href="/applications" style={[styles.button, styles.link]}>Back to Applications</Link>
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFE8CC', alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { color: '#102D52', fontSize: 18, textAlign: 'center' },
  button: { padding: 16, marginTop: 12 },
  link: { color: '#1769D2', fontSize: 16, fontWeight: '700' },
});
