import { webContentWidth } from '../utils/webLayout';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function AuthForm({ title, subtitle, children, footer }) {
  return (
    <SafeAreaView style={authStyles.screen} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={authStyles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[authStyles.content, webContentWidth(520)]}>
          <Text accessibilityRole="header" style={authStyles.title}>{title}</Text>
          <Text style={authStyles.subtitle}>{subtitle}</Text>

          <View style={authStyles.card}>
            {children}
          </View>
          <View style={authStyles.footer}>{footer}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** @param {import('react-native').TextInputProps & {label: string, icon: string}} props */
export function AuthField({ label, icon, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const isPassword = icon === 'lock';

  return (
    <View style={authStyles.field}>
      <Text style={authStyles.label}>{label}</Text>
      <View style={authStyles.inputRow}>
        <View accessible={false} style={authStyles.iconFrame}>
          {icon === 'person' ? (
            <><View style={authStyles.personHead} /><View style={authStyles.personBody} /></>
          ) : icon === 'email' ? (
            <View style={[authStyles.iconOutline, authStyles.envelope]}><View style={authStyles.envelopeFold} /></View>
          ) : (
            <><View style={authStyles.lockTop} /><View style={[authStyles.iconOutline, authStyles.lockBody]} /></>
          )}
        </View>
        <TextInput {...inputProps} accessibilityLabel={label} secureTextEntry={isPassword && !visible} placeholderTextColor="#687589" style={authStyles.input} />
        {isPassword ? (
          <Pressable accessibilityRole="button" accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onPress={() => setVisible((shown) => !shown)} style={authStyles.toggle}>
            <View accessible={false} style={authStyles.eye}>
              <View style={authStyles.eyeOutline} />
              <View style={authStyles.pupil} />
              {!visible ? <View style={authStyles.slashGap}><View style={authStyles.eyeSlash} /></View> : null}
            </View>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export const authStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFF8F0' },
  content: { paddingHorizontal: 18, paddingTop: 32, paddingBottom: 28 },
  title: { color: '#102D52', fontSize: 30, fontWeight: '800' },
  subtitle: { color: '#536274', fontSize: 16, lineHeight: 22, marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 22, padding: 20, gap: 16 },
  field: { gap: 7 },
  label: { color: '#102D52', fontSize: 16, fontWeight: '700' },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FB', borderColor: '#DDE2EB', borderWidth: 1.5, borderRadius: 13, minHeight: 49 },
  input: { color: '#102D52', fontSize: 15, flex: 1, minWidth: 0, paddingVertical: 11, paddingRight: 9 },
  iconFrame: { width: 45, alignItems: 'center', justifyContent: 'center' },
  iconOutline: { borderWidth: 1.7, borderColor: '#687589', borderRadius: 2 },
  personHead: { width: 9, height: 9, borderRadius: 5, borderWidth: 1.7, borderColor: '#687589', marginBottom: 2 },
  personBody: { width: 16, height: 8, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 1.7, borderBottomWidth: 0, borderColor: '#687589' },
  envelope: { width: 20, height: 14, alignItems: 'center', overflow: 'hidden' },
  envelopeFold: { width: 13, height: 13, borderRightWidth: 1.5, borderBottomWidth: 1.5, borderColor: '#687589', transform: [{ translateY: -7 }, { rotate: '45deg' }] },
  lockTop: { width: 10, height: 8, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 1.7, borderBottomWidth: 0, borderColor: '#687589' },
  lockBody: { width: 16, height: 12 },
  toggle: { width: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  eye: { width: 24, height: 24, justifyContent: 'center', alignItems: 'center' },
  eyeOutline: { position: 'absolute', width: 16, height: 16, borderWidth: 1.7, borderColor: '#687589', borderTopLeftRadius: 11, borderBottomRightRadius: 11, borderTopRightRadius: 2, borderBottomLeftRadius: 2, transform: [{ rotate: '45deg' }] },
  pupil: { width: 7, height: 7, borderRadius: 4, borderWidth: 1.7, borderColor: '#687589' },
  slashGap: { position: 'absolute', paddingVertical: 1.5, borderRadius: 3, backgroundColor: '#F8F9FB', transform: [{ rotate: '45deg' }] },
  eyeSlash: { width: 25, height: 1.7, borderRadius: 1, backgroundColor: '#687589' },
  button: { minHeight: 50, borderRadius: 12, backgroundColor: '#1769D2', alignItems: 'center', justifyContent: 'center', padding: 10, marginTop: 2 },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  error: { color: '#A12626', fontSize: 14 },
  success: { color: '#176344', fontSize: 14 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', marginTop: 12, columnGap: 5 },
  footerText: { color: '#536274', fontSize: 15 },
  loginLink: { minHeight: 44, justifyContent: 'center' },
  loginText: { color: '#1769D2', fontSize: 15, fontWeight: '800' },
});
