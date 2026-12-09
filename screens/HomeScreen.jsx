import { webContentWidth } from '../utils/webLayout';
import { useCallback, useContext, useState } from 'react';
import { Link, router, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAccountApplications } from '../utils/storage';
import ApplicationCard from '../components/ApplicationCard';

import AccountMenu from '../components/AccountMenu';
import { SessionTokenContext } from '../utils/session';

export default function HomeScreen() {
  const token = useContext(SessionTokenContext);
  const [applicationCount, setApplicationCount] = useState(null);
  const [latestApplication, setLatestApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);

    async function loadCount() {
      try {
        const applications = await getAccountApplications(token);
        if (active) {
          setApplicationCount(applications.length);
          // The API returns the most recently added application first.
          setLatestApplication(applications[0] ?? null);
        }
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCount();
    return () => { active = false; };
  }, [token]));

  const countLabel = loading ? '…' : loadError ? '—' : applicationCount;
  const summaryMessage = loading
    ? 'Loading your applications…'
    : loadError
      ? 'Could not load your count. Tap to view applications.'
      : applicationCount > 0
        ? 'Your most recent application'
        : 'No applications yet. Add one to get started.';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={[styles.content, webContentWidth(960)]}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <Text style={styles.brand}>🚀 Launchpad</Text>
            <AccountMenu />
          </View>
          <Text style={styles.student}>Austin Cole · CS3720 Mobile Applications Development</Text>
        </View>
        <View style={styles.welcome}>
          <Text style={styles.tagline}>Your search,</Text>
          <Text style={styles.taglineAccent}>organized.</Text>
        </View>
        <View style={styles.summaryCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={loading ? 'Loading applications' : loadError ? 'View applications. Count unavailable.' : `${applicationCount} applications tracked. View applications.`}
            accessibilityHint="Opens all applications"
            onPress={() => router.push('/applications')}
            style={({ pressed }) => [styles.summaryHeading, pressed && styles.pressedCard]}
          >
            <Text style={styles.eyebrow}>APPLICATIONS TRACKED</Text>
            <Text style={styles.count}>{countLabel}</Text>
          </Pressable>
          <Text style={styles.emptyText}>{summaryMessage}</Text>
          {!loading && !loadError && latestApplication ? (
            <View style={styles.latestApplication}>
              <ApplicationCard application={latestApplication} />
            </View>
          ) : !loading && !loadError && applicationCount === 0 ? <View style={styles.emptyIllustration}>
            <View style={styles.documentIcon}>
              <View style={styles.fold} />
              <View style={styles.documentLine} />
              <View style={[styles.documentLine, styles.shortLine]} />
              <View style={[styles.documentLine, styles.shortLine]} />
            </View>
          </View> : null}
        </View>
        <View style={styles.actions}>
          <Link href="/applications" style={[styles.actionButton, styles.outlineButton]}>View applications</Link>
          <Link href="/add" style={[styles.actionButton, styles.primaryButton]}>＋  Add an application</Link>
        </View>
      </ScrollView>
      <View style={styles.tabBar}>
        <Link href="/" style={styles.tabActive}><Text style={styles.tabActiveText}>Home</Text></Link>
        <Link href="/applications" style={styles.tab}><Text style={styles.tabText}>Applications</Text></Link>
        <Link href="/add" style={styles.tab}><Text style={styles.tabText}>Add</Text></Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF8F0' },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 22, paddingBottom: 24 },
  header: { marginBottom: 48 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  brand: { color: '#102D52', fontSize: 34, fontWeight: '800', letterSpacing: -0.8, flexShrink: 1 },
  student: { color: '#687A94', fontSize: 14, marginTop: 7 },
  welcome: { marginBottom: 28 },
  tagline: { color: '#102D52', fontSize: 36, fontWeight: '800', lineHeight: 39 },
  taglineAccent: { color: '#1769D2', fontSize: 36, fontWeight: '800', lineHeight: 39 },
  summaryCard: { alignItems: 'center', backgroundColor: '#FFE8CC', borderRadius: 22, paddingHorizontal: 20, paddingVertical: 24 },
  summaryHeading: { alignItems: 'center', alignSelf: 'stretch' },
  latestApplication: { alignSelf: 'stretch', marginTop: 18 },
  pressedCard: { opacity: 0.75 },
  eyebrow: { color: '#344B6B', fontSize: 13, fontWeight: '700', letterSpacing: 1.2 },
  count: { color: '#102D52', fontSize: 64, fontWeight: '800', marginTop: 10 },
  emptyText: { color: '#687A94', fontSize: 15, marginTop: 6, textAlign: 'center' },
  emptyIllustration: { alignItems: 'center', backgroundColor: '#FFF8F0', borderRadius: 14, height: 100, justifyContent: 'center', marginTop: 22, transform: [{ rotate: '-5deg' }], width: 118 },
  documentIcon: { alignItems: 'flex-start', backgroundColor: '#FFF8F0', borderRadius: 14, borderWidth: 2, borderColor: '#8FC2F4', height: 78, justifyContent: 'center', paddingHorizontal: 17, position: 'relative', transform: [{ rotate: '-5deg' }], width: 62 },
  fold: { backgroundColor: '#FFE8CC', borderBottomColor: '#8FC2F4', borderBottomWidth: 2, borderLeftColor: '#8FC2F4', borderLeftWidth: 2, height: 17, position: 'absolute', right: 0, top: 0, width: 17 },
  documentLine: { backgroundColor: '#8FC2F4', borderRadius: 3, height: 5, marginTop: 7, width: 27 },
  shortLine: { width: 20 },
  actions: { gap: 12, marginTop: 24 },
  actionButton: { borderRadius: 18, fontSize: 17, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 18, paddingVertical: 17, textAlign: 'center' },
  outlineButton: { backgroundColor: '#FFF8F0', borderColor: '#2879E8', borderWidth: 2, color: '#1769D2' },
  primaryButton: { backgroundColor: '#1769D2', color: '#FFFFFF' },
  tabBar: { alignItems: 'center', backgroundColor: '#FFF8F0', borderTopColor: '#E8DED2', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-around', paddingTop: 10, paddingBottom: 4 },
  tab: { alignItems: 'center', gap: 2, paddingHorizontal: 28, paddingVertical: 4 },
  tabActive: { alignItems: 'center', gap: 2, paddingHorizontal: 28, paddingVertical: 4 },
  tabText: { color: '#687A94', fontSize: 13 },
  tabActiveText: { color: '#1769D2', fontSize: 13, fontWeight: '700' },
});
