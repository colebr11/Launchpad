import defaultCompanyImage from '../assets/images/default-company.png';
import { useContext, useRef, useState } from 'react';
import { Alert, Image, Keyboard, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import FormIcon from '../components/FormIcon';
import { createAccountApplication, updateAccountApplication } from '../utils/storage';
import * as ImagePicker from 'expo-image-picker';
import { compressPickedLogo } from '../utils/companyLogo';
import { parseApplicationDate, toApplicationDate } from '../utils/applicationDates';
import { SessionTokenContext } from '../utils/session';
import { statuses } from '../utils/applicationOptions';

export default function AddApplicationScreen({ initialApplication = null }) {
  const token = useContext(SessionTokenContext);
  const saveInProgress = useRef(false);
  const editing = initialApplication !== null;
  const [company, setCompany] = useState(initialApplication?.company ?? '');
  const [position, setPosition] = useState(initialApplication?.position ?? '');
  const [date, setDate] = useState(() => initialApplication ? parseApplicationDate(initialApplication.date) : new Date());
  const [status, setStatus] = useState(initialApplication?.status ?? 'Applied');
  const [imageUrl, setImageUrl] = useState(initialApplication?.imageUrl ?? '');
  const [picked, setPicked] = useState(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const preview = picked?.uri ?? imageUrl;
  const [notes, setNotes] = useState(initialApplication?.notes ?? '');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStatuses, setShowStatuses] = useState(false);
  const [saving, setSaving] = useState(false);

  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  async function chooseLogo() {
    Keyboard.dismiss();
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });
      if (!result.canceled) {
        setPicked(result.assets[0]);
        setPreviewFailed(false);
      }
    } catch {
      Alert.alert('Could not open photos', 'Please try choosing the image again.');
    }
  }

  function removeLogo() {
    setPicked(null);
    setImageUrl('');
    setPreviewFailed(false);
  }

  async function handleSave() {
    if (saveInProgress.current) return;
    if (!company.trim() || !position.trim()) {
      Alert.alert('Missing information', 'Please enter the company name and position title.');
      return;
    }
    saveInProgress.current = true;
    setSaving(true);
    try {
      const savedLogo = picked ? await compressPickedLogo(picked) : imageUrl;
      const fields = { company: company.trim(), position: position.trim(), date: toApplicationDate(date), status, notes: notes.trim(), imageUrl: savedLogo };
      if (editing) {
        await updateAccountApplication(initialApplication.id, fields, token);
        router.back();
        return;
      }
      await createAccountApplication(fields, token);
      Alert.alert('Application saved', `${company.trim()} was added to your applications.`, [
        { text: 'View applications', onPress: () => router.replace('/applications') },
        { text: 'Add another', onPress: () => { setCompany(''); setPosition(''); setDate(new Date()); setStatus('Applied'); setNotes(''); removeLogo(); } },
      ]);
    } catch (error) {
      Alert.alert('Could not save', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      saveInProgress.current = false;
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <ScrollView
        style={{ flex: 1 }}
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heading}>
          <View style={styles.headingText}><Text style={styles.title}>{editing ? 'Edit Application' : 'Add Application'}</Text><Text style={styles.subtitle}>{editing ? 'Update your details, then save your changes.' : 'Enter the details of your job application.'}</Text></View>
          {!editing && <View accessible={false} style={styles.headingMark}>
            <View style={styles.headingPlus}>
              <View style={styles.plusHorizontal} />
              <View style={styles.plusVertical} />
            </View>
          </View>}
        </View>
        <View style={styles.formCard}>
          <FieldLabel label="Company Name" />
          <InputWithIcon icon="building" value={company} onChangeText={setCompany} placeholder="e.g. Google" returnKeyType="next" underlineColorAndroid="transparent" />

          <FieldLabel label="Position Title" />
          <InputWithIcon icon="briefcase" value={position} onChangeText={setPosition} placeholder="e.g. Software Engineering Intern" returnKeyType="next" underlineColorAndroid="transparent" />

          <FieldLabel label="Application Date" />
          <Pressable onPress={() => setShowDatePicker(true)} style={styles.selectInput} accessibilityRole="button">
            <FormIcon name="calendar" /><Text style={styles.fieldValue}>{formattedDate}</Text><FormIcon name="calendar" />
          </Pressable>
          {showDatePicker && <DateTimePicker value={date} mode="date" display="default" maximumDate={new Date()} onChange={(_, selected) => { setShowDatePicker(false); if (selected) setDate(selected); }} />}

          <FieldLabel label="Application Status" />
          <Pressable onPress={() => setShowStatuses(true)} style={styles.selectInput} accessibilityRole="button">
            <FormIcon name="flag" /><Text style={styles.fieldValue}>{status}</Text><FormIcon name="chevron" />
          </Pressable>

          <FieldLabel label="Notes (Optional)" />
          <View style={styles.notesField}><View style={styles.notesIcon}><FormIcon name="document" /></View><TextInput value={notes} onChangeText={setNotes} placeholder="e.g. Applied through company website, referred by..., etc." placeholderTextColor="#8995A5" style={styles.notes} multiline textAlignVertical="top" /></View>

          <FieldLabel label="Company Logo (Optional)" />
          <View style={styles.logoRow}>
            <Image source={preview && !previewFailed ? { uri: preview } : defaultCompanyImage}
              onError={() => setPreviewFailed(true)} resizeMode="contain" style={styles.logoPreview} />
            <Pressable accessibilityRole="button" disabled={saving} onPress={chooseLogo} style={styles.logoAction}>
              <Text style={styles.selectedStatus}>{preview ? 'Change logo' : 'Choose logo'}</Text>
            </Pressable>
            {Boolean(preview) && <Pressable accessibilityRole="button" accessibilityLabel="Remove logo" disabled={saving} onPress={removeLogo} style={styles.logoAction}>
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>}
          </View>

          <Pressable onPress={handleSave} disabled={saving} style={[styles.saveButton, saving && styles.disabledButton]}>
            <Text style={styles.saveLabel}>{saving ? 'Saving…' : editing ? 'Save Changes' : 'Save Application'}</Text>
          </Pressable>
          {editing && <Pressable accessibilityRole="button" disabled={saving} onPress={() => router.back()} style={styles.cancelButton}><Text style={styles.selectedStatus}>Cancel</Text></Pressable>}
        </View>
      </ScrollView>
      {!editing ? <SafeAreaView edges={['bottom']} style={styles.tabBar}>
        <Link href="/" style={styles.tab}><Text style={styles.tabText}>Home</Text></Link>
        <Link href="/applications" style={styles.tab}><Text style={styles.tabText}>Applications</Text></Link>
        <Link href="/add" style={styles.tabActive}><Text style={styles.tabActiveText}>Add</Text></Link>
      </SafeAreaView> : <SafeAreaView edges={['bottom']} style={{ backgroundColor: '#FFFFFF' }} />}
      <Modal visible={showStatuses} transparent animationType="fade" onRequestClose={() => setShowStatuses(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowStatuses(false)}>
          <View style={styles.statusMenu}><Text style={styles.menuTitle}>Application Status</Text>
            {statuses.map((option) => <Pressable key={option} onPress={() => { setStatus(option); setShowStatuses(false); }} style={styles.statusOption}><Text style={[styles.statusText, option === status && styles.selectedStatus]}>{option}</Text>{option === status && <Text style={styles.check}>✓</Text>}</Pressable>)}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function FieldLabel({ label }) { return <Text style={styles.label}>{label}</Text>; }
function InputWithIcon({ icon, ...inputProps }) {
  return <View style={styles.iconInput}><View style={styles.inputIcon}><FormIcon name={icon} /></View><TextInput {...inputProps} placeholderTextColor="#8995A5" style={styles.input} /></View>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFE8CC' },
  content: { flexGrow: 1, paddingHorizontal: 14, paddingTop: 24, paddingBottom: 16 },
  heading: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  headingText: { flex: 1, paddingRight: 10 },
  title: { color: '#102D52', fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: '#455B76', fontSize: 15, fontWeight: '500', lineHeight: 22, marginTop: 7 },
  headingMark: { alignItems: 'center', borderColor: '#1769D2', borderRadius: 22, borderWidth: 3.5, height: 44, justifyContent: 'center', marginLeft: 8, width: 44 },
  headingPlus: { width: 22, height: 22 },
  plusHorizontal: { position: 'absolute', left: 0, top: 9, width: 22, height: 4, borderRadius: 2, backgroundColor: '#1769D2' },
  plusVertical: { position: 'absolute', left: 9, top: 0, width: 4, height: 22, borderRadius: 2, backgroundColor: '#1769D2' },
  formCard: { flexGrow: 1, backgroundColor: '#FFFFFF', borderRadius: 20, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 22 },
  label: { color: '#1D2939', fontSize: 15, fontWeight: '700', marginBottom: 7, marginTop: 14 },
  input: { flex: 1, minWidth: 0, color: '#26384A', fontSize: 15, minHeight: 48, paddingVertical: 10, paddingLeft: 0, paddingRight: 12 },
  iconInput: { alignItems: 'center', borderColor: '#E2E7ED', borderRadius: 10, borderWidth: 1.5, flexDirection: 'row', minHeight: 50, paddingLeft: 12, backgroundColor: '#FCFCFD' },
  inputIcon: { color: '#687A94', fontSize: 19, marginRight: 10 },
  selectInput: { alignItems: 'center', borderColor: '#E2E7ED', borderRadius: 10, borderWidth: 1.5, flexDirection: 'row', gap: 11, minHeight: 50, paddingHorizontal: 12, backgroundColor: '#FCFCFD' },
  fieldValue: { flex: 1, color: '#26384A', fontSize: 15 },
  notesField: { flexGrow: 1, alignItems: 'flex-start', borderColor: '#E2E7ED', borderRadius: 10, borderWidth: 1.5, flexDirection: 'row', minHeight: 112, paddingHorizontal: 12, paddingTop: 10, backgroundColor: '#FCFCFD' },
  notesIcon: { marginRight: 10, marginTop: 2 },
  notes: { color: '#26384A', flex: 1, fontSize: 15, minHeight: 78, paddingTop: 2 },
  logoRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  logoPreview: { width: 46, height: 46, borderRadius: 10, backgroundColor: '#FFF8F0' },
  logoAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  removeText: { color: '#B42323', fontWeight: '600' },
  saveButton: { alignItems: 'center', backgroundColor: '#1769D2', borderRadius: 11, justifyContent: 'center', marginTop: 20, minHeight: 54 },
  saveLabel: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  disabledButton: { opacity: 0.65 },
  cancelButton: { alignItems: 'center', padding: 16, marginTop: 8 },
  tabBar: { alignItems: 'center', backgroundColor: '#FFFFFF', borderTopColor: '#E8DED2', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 10 },
  tab: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 4 },
  tabActive: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 4 },
  tabText: { color: '#687A94', fontSize: 13 },
  tabActiveText: { color: '#1769D2', fontSize: 13, fontWeight: '700' },
  modalBackdrop: { backgroundColor: 'rgba(15, 23, 42, 0.3)', flex: 1, justifyContent: 'center', padding: 28 },
  statusMenu: { backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 18, paddingVertical: 12 },
  menuTitle: { color: '#102D52', fontSize: 18, fontWeight: '700', paddingVertical: 12 },
  statusOption: { alignItems: 'center', borderTopColor: '#EEF1F4', borderTopWidth: StyleSheet.hairlineWidth, flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 13 },
  statusText: { color: '#344054', fontSize: 16 },
  selectedStatus: { color: '#1769D2', fontWeight: '700' },
  check: { color: '#1769D2', fontSize: 18, fontWeight: '700' },
});
