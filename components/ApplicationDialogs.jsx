import { useState } from 'react';
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export function useApplicationDialogs() {
  const [dialog, setDialog] = useState(null);

  function showDialog(title, message, buttons) {
    if (Platform.OS === 'web') {
      setDialog({ title, message, buttons: buttons ?? [{ text: 'OK' }] });
    } else {
      Alert.alert(title, message, buttons);
    }
  }

  return {
    showDialog,
    dialog: dialog && (
      <Modal visible transparent animationType="fade" onRequestClose={() => {
        if (dialog.buttons.some((button) => button.style === 'cancel') || dialog.buttons.length === 1) setDialog(null);
      }}>
        <View style={styles.overlay}>
          <View style={styles.card} accessibilityViewIsModal accessibilityRole="alert">
            <Text accessibilityRole="header" style={styles.title}>{dialog.title}</Text>
            <Text style={styles.message}>{dialog.message}</Text>
            {dialog.buttons.map((button) => (
              <Pressable key={button.text} accessibilityRole="button" style={styles.button} onPress={() => {
                setDialog(null);
                button.onPress?.();
              }}>
                <Text style={[styles.action, button.style === 'destructive' && styles.danger]}>{button.text}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    ),
  };
}

const styles = StyleSheet.create({
  overlay: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(15, 23, 42, 0.35)' },
  card: { width: '100%', maxWidth: 420, borderRadius: 22, padding: 20, gap: 8, backgroundColor: '#FFFFFF' },
  title: { color: '#102D52', fontSize: 22, fontWeight: '800' },
  message: { color: '#536274', fontSize: 15, lineHeight: 21 },
  button: { minHeight: 44, justifyContent: 'center' },
  action: { color: '#1769D2', fontSize: 16, fontWeight: '700' },
  danger: { color: '#A12626' },
});
