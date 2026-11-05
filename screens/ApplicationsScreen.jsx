import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Button, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Link, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormIcon from '../components/FormIcon';
import ApplicationCard from '../components/ApplicationCard';
import { getApplications, importApplications } from '../utils/storage';
import { fetchSampleApplications } from '../utils/sampleApplications';
import { statuses } from '../utils/applicationOptions';

const sortOptions = [
  { value: 'added', label: 'Recently added' },
  { value: 'date', label: 'Application date (newest)' },
  { value: 'status', label: 'Status (A–Z)' },
];

const filterOptions = [{ value: 'all', label: 'All statuses' }, ...statuses.map((status) => ({ value: status, label: status }))];

export default function ApplicationsScreen() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [importing, setImporting] = useState(false);
  const importInProgress = useRef(false);
  const [sort, setSort] = useState('added');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [menu, setMenu] = useState(null);
  const menuOptions = menu === 'filter' ? filterOptions : sortOptions;
  const selectedOption = menu === 'filter' ? statusFilter : sort;

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError(false);

    async function loadApplications() {
      try {
        const saved = await getApplications();
        if (!Array.isArray(saved)) throw new Error('Invalid application list');
        if (active) setApplications(saved);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadApplications();
    return () => { active = false; };
    // The retry counter deliberately re-runs this focus effect after a failed read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retry]));

  async function handleLoadSamples() {
    if (importInProgress.current) return;
    importInProgress.current = true;
    setImporting(true);
    try {
      const records = await fetchSampleApplications();
      const { added } = await importApplications(records);
      setRetry((value) => value + 1);
      Alert.alert(added ? 'Samples loaded' : 'Samples already loaded',
        added ? `${added} sample applications added. Existing applications and edits were kept.` : 'All samples are already saved. Your edits were kept.');
    } catch {
      Alert.alert('Could not load samples', 'Please try again. Check your internet connection if the problem continues.');
    } finally {
      importInProgress.current = false;
      setImporting(false);
    }
  }

  const sortedApplications = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sorted = applications.filter((application) =>
      (statusFilter === 'all' || application.status === statusFilter) &&
      (application.company.toLowerCase().includes(query) || application.position.toLowerCase().includes(query))
    );
    // Filtering preserves the order records were added in storage.
    if (sort === 'added') return sorted;
    if (sort === 'date') {
      sorted.sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
    } else {
      sorted.sort((a, b) => a.status.localeCompare(b.status));
    }
    return sorted;
  }, [applications, search, statusFilter, sort]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <FlatList
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={styles.list}
        contentContainerStyle={styles.content}
        data={loading || error ? [] : sortedApplications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ApplicationCard application={item} />}
        ListHeaderComponent={
          <View style={styles.heading}>
            <View style={styles.titleRow}>
              <Text style={[styles.title, styles.headingTitle]}>All Applications</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Load sample applications"
                accessibilityHint="Downloads fictional applications and saves them on this device"
                accessibilityState={{ disabled: importing || loading, busy: importing }}
                disabled={importing || loading}
                onPress={handleLoadSamples}
                style={[styles.sampleButton, (importing || loading) && styles.sampleButtonDisabled]}
              >
                {importing ? <ActivityIndicator size="small" color="#1769D2" /> : null}
                <Text style={styles.sampleButtonText}>{importing ? 'Loading…' : 'Load samples'}</Text>
              </Pressable>
            </View>
            <Text style={styles.subtitle}>Your applications, organized.</Text>
            <View style={styles.controlsRow}>
              <TextInput
                accessibilityLabel="Search by company or job title"
                placeholder="Search…"
                placeholderTextColor="#687A94"
                value={search}
                onChangeText={setSearch}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                style={styles.searchInput}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Filter by status: ${statusFilter === 'all' ? 'All statuses' : statusFilter}`}
                accessibilityState={{ expanded: menu === 'filter' }}
                onPress={() => setMenu('filter')}
                style={[styles.sortButton, statusFilter !== 'all' && styles.activeFilter]}
              >
                <Text style={[styles.sortLabel, statusFilter !== 'all' && styles.activeFilterLabel]}>Filter{statusFilter !== 'all' ? ' •' : ''}</Text>
                <FormIcon name="chevron" />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sort by ${sortOptions.find((option) => option.value === sort).label}`}
                accessibilityState={{ expanded: menu === 'sort' }}
                onPress={() => setMenu('sort')}
                style={styles.sortButton}
              >
                <Text style={styles.sortLabel}>Sort by</Text>
                <FormIcon name="chevron" />
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            {loading ? <><ActivityIndicator color="#1769D2" /><Text style={styles.message}>Loading applications…</Text></> : error ? (
              <>
                <Text style={styles.emptyTitle}>Could not load applications</Text>
                <Text style={styles.message}>Please try again.</Text>
                <Button title="Try again" color="#1769D2" onPress={() => setRetry((value) => value + 1)} />
              </>
            ) : applications.length > 0 ? (
              <>
                <Text style={styles.emptyTitle}>No matching applications</Text>
                <Text style={styles.message}>Try a different search or status filter.</Text>
                <Pressable accessibilityRole="button" onPress={() => { setSearch(''); setStatusFilter('all'); }} style={styles.actionButton}>
                  <Text style={styles.actionText}>Clear search and filter</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.emptyTitle}>Your next opportunity starts here.</Text>
                <Text style={styles.message}>Add your first application to keep track of it.</Text>
                <Link href="/add" style={[styles.actionButton, styles.actionText]}>Add an application</Link>
              </>
            )}
          </View>
        }
      />
      <SafeAreaView edges={['bottom']} style={styles.tabBar}>
        <Link href="/" style={styles.tab}><Text style={styles.tabText}>Home</Text></Link>
        <Link href="/applications" style={styles.tab} accessibilityState={{ selected: true }}><Text style={styles.tabActiveText}>Applications</Text></Link>
        <Link href="/add" style={styles.tab}><Text style={styles.tabText}>Add</Text></Link>
      </SafeAreaView>
      <Modal visible={menu !== null} transparent animationType="fade" onRequestClose={() => setMenu(null)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenu(null)} accessibilityRole="button" accessibilityLabel="Close options" />
          <View style={styles.sortMenu} accessibilityViewIsModal>
            <ScrollView>
              <Text style={styles.menuTitle} accessibilityRole="header">{menu === 'filter' ? 'Filter by status' : 'Sort applications'}</Text>
              {menuOptions.map((option) => (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: option.value === selectedOption }}
                  onPress={() => { if (menu === 'filter') setStatusFilter(option.value); else setSort(option.value); setMenu(null); }}
                  style={styles.sortOption}
                >
                  <Text style={[styles.optionText, option.value === selectedOption && styles.selectedOption]}>{option.label}</Text>
                  {option.value === selectedOption && <Text style={styles.check} accessible={false}>✓</Text>}
                </Pressable>
              ))}
              <Pressable accessibilityRole="button" onPress={() => setMenu(null)} style={styles.sortOption}>
                <Text style={styles.selectedOption}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFE8CC' },
  list: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingTop: 24, paddingBottom: 24 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  headingTitle: { flex: 1 },
  sampleButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44, maxWidth: 110, borderRadius: 10, borderWidth: 1, borderColor: '#B8D3F4', backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 8, gap: 4 },
  sampleButtonText: { color: '#1769D2', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  sampleButtonDisabled: { opacity: 0.55 },
  heading: { marginBottom: 16 },
  title: { color: '#102D52', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: '#687A94', fontSize: 15, marginTop: 6 },
  controlsRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 22 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 48, backgroundColor: '#FFFFFF', borderColor: '#E2E7ED', borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 12, fontSize: 14, color: '#102D52' },
  activeFilter: { backgroundColor: '#E0F0FF', borderColor: '#1769D2' },
  activeFilterLabel: { color: '#0957AE' },
  sortButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#E2E7ED', borderRadius: 10, borderWidth: 1, flexDirection: 'row', gap: 4, minHeight: 48, paddingHorizontal: 8, paddingVertical: 12 },
  sortLabel: { color: '#455B76', fontSize: 14 },
  emptyCard: { alignItems: 'center', backgroundColor: '#FFE8CC', borderRadius: 18, padding: 24 },
  emptyTitle: { color: '#102D52', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  message: { color: '#536680', fontSize: 15, lineHeight: 22, marginTop: 10, textAlign: 'center' },
  actionButton: { backgroundColor: '#1769D2', borderRadius: 12, marginTop: 20, overflow: 'hidden', paddingHorizontal: 18, paddingVertical: 15 },
  actionText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  tabBar: { alignItems: 'center', backgroundColor: '#FFFFFF', borderTopColor: '#E8DED2', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 6 },
  tab: { paddingHorizontal: 16, paddingVertical: 14 },
  tabText: { color: '#687A94', fontSize: 13 },
  tabActiveText: { color: '#1769D2', fontSize: 13, fontWeight: '700' },
  modalBackdrop: { backgroundColor: 'rgba(15, 23, 42, 0.3)', flex: 1, justifyContent: 'center', padding: 24 },
  sortMenu: { backgroundColor: '#FFFFFF', borderRadius: 18, paddingHorizontal: 20, paddingVertical: 12, maxHeight: '80%' },
  menuTitle: { color: '#102D52', fontSize: 20, fontWeight: '700', paddingVertical: 12 },
  sortOption: { alignItems: 'center', borderTopColor: '#EEF1F4', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', gap: 12, minHeight: 48, paddingVertical: 14 },
  optionText: { color: '#455B76', fontSize: 16, flex: 1 },
  selectedOption: { color: '#1769D2', fontSize: 16, fontWeight: '700' },
  check: { color: '#1769D2', fontSize: 18, fontWeight: '700' },
});
