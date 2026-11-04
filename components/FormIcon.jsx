import { StyleSheet, View } from 'react-native';

// Native shapes keep these small field icons consistent across devices.
export default function FormIcon({ name }) {
  if (name === 'chevron') return <View accessible={false} style={styles.chevron} />;
  if (name === 'calendar') return (
    <View accessible={false} style={styles.frame}>
      <View style={styles.calendarBody}>
        <View style={styles.calendarDivider} />
        <View style={styles.calendarDays}>{[0, 1, 2, 3, 4, 5].map((day) => <View key={day} style={styles.day} />)}</View>
      </View>
      <View style={[styles.binding, { left: 6 }]} />
      <View style={[styles.binding, { right: 6 }]} />
    </View>
  );
  return (
    <View accessible={false} style={styles.frame}>
      {name === 'flag' ? <><View style={styles.pole} /><View style={styles.flag} /></> : (
        <>
          <View style={[styles.outline, name === 'briefcase' && styles.caseOutline]}>
            {name === 'building' ? <View style={styles.windows}>{[0, 1, 2, 3, 4, 5].map((key) => <View key={key} style={styles.window} />)}</View> : (
              <><View style={styles.line} /><View style={styles.line} />{name === 'document' && <View style={styles.line} />}</>
            )}
          </View>
          {name === 'briefcase' && <View style={styles.handle} />}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: 22, height: 24, justifyContent: 'center', alignItems: 'center' },
  outline: { width: 17, height: 20, borderWidth: 1.5, borderRadius: 2, borderColor: '#748399', justifyContent: 'center', alignItems: 'center', gap: 3 },
  line: { width: 9, height: 1.5, backgroundColor: '#748399' },
  windows: { width: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  window: { width: 3, height: 3, backgroundColor: '#748399' },
  caseOutline: { width: 20, height: 15, marginTop: 4 },
  handle: { position: 'absolute', top: 1, width: 8, height: 5, borderWidth: 1.5, borderColor: '#748399', borderRadius: 2 },
  calendarBody: { width: 20, height: 19, borderWidth: 1.5, borderRadius: 3, borderColor: '#748399', marginTop: 3 },
  calendarDivider: { height: 1.5, backgroundColor: '#748399', marginTop: 4 },
  calendarDays: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, width: 12, alignSelf: 'center', marginTop: 3 },
  day: { width: 2.5, height: 2.5, borderRadius: 0.5, backgroundColor: '#748399' },
  binding: { position: 'absolute', top: 1, height: 6, width: 2, borderRadius: 1, backgroundColor: '#748399' },
  pole: { height: 21, width: 1.5, backgroundColor: '#748399', position: 'absolute', left: 3, top: 2 },
  flag: { width: 14, height: 10, borderWidth: 1.5, borderColor: '#748399', position: 'absolute', left: 4, top: 3, borderTopRightRadius: 3 },
  chevron: { width: 8, height: 8, borderBottomWidth: 1.5, borderRightWidth: 1.5, borderColor: '#748399', transform: [{ rotate: '45deg' }], marginHorizontal: 4, marginBottom: 4 },
});
