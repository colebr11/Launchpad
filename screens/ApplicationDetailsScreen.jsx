import { webContentWidth } from '../utils/webLayout';
import { useCallback, useContext, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link, router, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatApplicationDate } from '../utils/applicationDates';
import ApplicationCard from '../components/ApplicationCard';
import { useApplicationDialogs } from '../components/ApplicationDialogs';
import FormIcon from '../components/FormIcon';
import { deleteAccountApplication, getAccountApplication, updateAccountApplication } from '../utils/storage';
import { statuses } from '../utils/applicationOptions';
import { SessionTokenContext } from '../utils/session';

export default function ApplicationDetailsScreen({ id }) {
  const { showDialog, dialog } = useApplicationDialogs();
  const token = useContext(SessionTokenContext);
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  const [showStatuses, setShowStatuses] = useState(false);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError(false);
    getAccountApplication(id, token).then((record) => {
      if (active) setApplication(record);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
    // The retry counter deliberately re-runs this focus effect after a failed read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, token, retry]));

  async function changeStatus(status) {
    if (saving.current) return;
    if (status === application.status) { setShowStatuses(false); return; }
    saving.current = true;
    setBusy(true);
    try {
      const updated = await updateAccountApplication(id, { ...application, status }, token);
      setApplication(updated);
      setShowStatuses(false);
    } catch {
      showDialog('Could not update status', 'Refresh the application before trying again.');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  function confirmDelete() {
    if (saving.current) return;
    showDialog('Delete application?', `Delete your ${application.position} application at ${application.company}? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        if (saving.current) return;
        saving.current = true;
        setBusy(true);
        try {
          await deleteAccountApplication(id, token);
          router.replace('/applications');
        } catch {
          showDialog('Could not delete', 'Refresh your applications before trying again.');
        } finally {
          saving.current = false;
          setBusy(false);
        }
      } },
    ]);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      <ScrollView contentContainerStyle={[styles.content, webContentWidth(720)]}>
        {loading ? <View style={styles.messageCard}><ActivityIndicator color="#1769D2" /><Text style={styles.message}>Loading application…</Text></View> : error || !application ? (
          <View style={styles.messageCard}>
            <Text style={styles.title}>{error ? 'Could not load application' : 'Application not found'}</Text>
            <Text style={styles.message}>{error ? 'Please try again.' : 'This application may have been deleted.'}</Text>
            {error && <Pressable accessibilityRole="button" onPress={() => setRetry((value) => value + 1)} style={styles.primaryButton}><Text style={styles.primaryText}>Try again</Text></Pressable>}
            <Link href="/applications" style={styles.backLink}>Back to Applications</Link>
          </View>
        ) : <>
          <ApplicationCard application={application} interactive={false} />
          <View style={styles.section}>
            <Text style={styles.title}>Status</Text>
            <DetailRow icon="flag" label="Current Status" value={application.status} />
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => setShowStatuses(true)} style={[styles.primaryButton, busy && styles.disabled]}>
              <Text style={styles.primaryText}>Edit Status</Text>
            </Pressable>
          </View>
          <View style={styles.section}>
            <Text style={styles.title}>Application Details</Text>
            <DetailRow icon="briefcase" label="Position Title" value={application.position} />
            <DetailRow icon="building" label="Company" value={application.company} />
            <DetailRow icon="calendar" label="Application Date" value={formatApplicationDate(application.date)} />
            <DetailRow icon="calendar" label="Last Status Update" value={formatApplicationDate(application.statusDate)} />
          </View>
          <View style={styles.section}>
            <Text style={styles.title}>Notes</Text>
            <Text style={styles.notes}>{application.notes?.trim() || 'No notes added.'}</Text>
          </View>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => router.push({ pathname: '/edit/[id]', params: { id } })} style={[styles.outlineButton, busy && styles.disabled]}>
              <Text style={styles.editText}>Edit Application</Text>
            </Pressable>
            <Pressable accessibilityRole="button" disabled={busy} onPress={confirmDelete} style={[styles.outlineButton, styles.deleteButton, busy && styles.disabled]}>
              <Text style={styles.deleteText}>Delete Application</Text>
            </Pressable>
          </View>
        </>}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.tabBar}>
        <Link href="/" style={styles.tab}><Text style={styles.tabText}>Home</Text></Link>
        <Link href="/applications" style={styles.tab}><Text style={styles.tabActiveText}>Applications</Text></Link>
        <Link href="/add" style={styles.tab}><Text style={styles.tabText}>Add</Text></Link>
      </SafeAreaView>
      <Modal visible={showStatuses} transparent animationType="fade" onRequestClose={() => { if (!busy) setShowStatuses(false); }}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} disabled={busy} onPress={() => setShowStatuses(false)} accessibilityRole="button" accessibilityLabel="Close status choices" />
          <View style={styles.menu} accessibilityViewIsModal>
            <ScrollView>
              <Text style={styles.title}>Application Status</Text>
              <Text style={styles.message}>{busy ? 'Saving status…' : 'Select a status to save it immediately.'}</Text>
              {statuses.map((status) => <Pressable key={status} accessibilityRole="radio" accessibilityState={{ checked: application?.status === status, disabled: busy }} disabled={busy} onPress={() => changeStatus(status)} style={styles.option}>
                <Text style={[styles.optionText, application?.status === status && styles.tabActiveText]}>{status}</Text>
                {application?.status === status && <Text style={styles.tabActiveText}>✓</Text>}
              </Pressable>)}
              <Pressable accessibilityRole="button" disabled={busy} onPress={() => setShowStatuses(false)} style={styles.option}><Text style={styles.editText}>Cancel</Text></Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
      {dialog}
    </SafeAreaView>
  );
}

function DetailRow({ icon, label, value }) {
  return <View style={styles.detailRow}><FormIcon name={icon} /><View style={styles.detailText}><Text style={styles.label}>{label}</Text><Text style={styles.value}>{value}</Text></View></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFE8CC' },
  content: { flexGrow: 1, padding: 16 },
  section: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 12 },
  title: { color: '#102D52', fontSize: 17, fontWeight: '700' },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EEF1F4' },
  detailText: { flex: 1 },
  label: { color: '#687A94', fontSize: 12, marginBottom: 4 },
  value: { color: '#102D52', fontSize: 15, lineHeight: 22 },
  notes: { color: '#536680', fontSize: 15, lineHeight: 23, marginTop: 10 },
  primaryButton: { backgroundColor: '#1769D2', borderRadius: 10, alignItems: 'center', padding: 14, marginTop: 12 },
  primaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  outlineButton: { flexGrow: 1, flexBasis: 140, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#1769D2', borderRadius: 10, backgroundColor: '#FFFFFF', padding: 14 },
  editText: { color: '#1769D2', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  deleteButton: { borderColor: '#D95353', backgroundColor: '#FFF6F6' },
  deleteText: { color: '#B42323', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.3)', justifyContent: 'center', padding: 24 },
  menu: { maxHeight: '80%', backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20 },
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EEF1F4' },
  optionText: { color: '#344054', fontSize: 16, flex: 1 },
  disabled: { opacity: 0.6 },
  messageCard: { backgroundColor: '#FFFFFF', borderRadius: 16, alignItems: 'center', padding: 24 },
  message: { color: '#687A94', fontSize: 14, lineHeight: 21, marginTop: 10 },
  backLink: { color: '#1769D2', fontSize: 16, paddingVertical: 16 },
  tabBar: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#FFFFFF', paddingVertical: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E8DED2' },
  tab: { paddingHorizontal: 16, paddingVertical: 14 },
  tabText: { color: '#687A94', fontSize: 13 },
  tabActiveText: { color: '#1769D2', fontSize: 13, fontWeight: '700' },
});
