import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import FormIcon from './FormIcon';

export default function ApplicationDateField({ date, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable disabled={disabled} onPress={() => setOpen(true)} style={styles.input} accessibilityRole="button" accessibilityLabel="Application Date">
        <FormIcon name="calendar" />
        <Text style={styles.value}>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
        <FormIcon name="calendar" />
      </Pressable>
      {open && <DateTimePicker value={date} mode="date" display="default" maximumDate={new Date()} onChange={(_, selected) => {
        setOpen(false);
        if (selected) onChange(selected);
      }} />}
    </>
  );
}

const styles = StyleSheet.create({
  input: { alignItems: 'center', borderColor: '#E2E7ED', borderRadius: 10, borderWidth: 1.5, flexDirection: 'row', gap: 11, minHeight: 50, paddingHorizontal: 12, backgroundColor: '#FCFCFD' },
  value: { flex: 1, color: '#26384A', fontSize: 15 },
});
