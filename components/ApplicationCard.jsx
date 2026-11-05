import defaultCompanyImage from '../assets/images/default-company.png';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { logoUri } from '../utils/companyLogo';
import FormIcon from './FormIcon';

const statusColors = {
  Applied: { backgroundColor: '#E0F0FF', color: '#0957AE' },
  'Initial Interest': { backgroundColor: '#EEE7FF', color: '#6845A0' },
  Interviewing: { backgroundColor: '#FFF0DC', color: '#985000' },
  Offered: { backgroundColor: '#DFF5E7', color: '#176B3B' },
  Accepted: { backgroundColor: '#DFF5E7', color: '#176B3B' },
  Rejected: { backgroundColor: '#FFE5E5', color: '#AC3030' },
  Withdrawn: { backgroundColor: '#ECEFF4', color: '#4D5D73' },
};

function CompanyLogo({ uri }) {
  const [failed, setFailed] = useState(false);
  return <Image
    source={uri && !failed ? { uri } : defaultCompanyImage}
    defaultSource={defaultCompanyImage}
    onError={() => setFailed(true)}
    resizeMode="contain"
    style={styles.logo}
    accessible={false}
  />;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ApplicationCard({ application, interactive = true }) {
  const imageUrl = logoUri(application.imageUrl) ?? '';
  const badge = statusColors[application.status] ?? statusColors.Withdrawn;
  const Container = interactive ? Pressable : View;

  return (
    <Container
      accessibilityRole={interactive ? 'button' : undefined}
      accessibilityLabel={`${application.company}, ${application.position}, ${application.status}, applied ${formatDate(application.date)}`}
      accessibilityHint={interactive ? 'Opens application details' : undefined}
      onPress={interactive ? () => router.push({ pathname: '/application/[id]', params: { id: application.id } }) : undefined}
      style={interactive ? ({ pressed }) => [styles.card, pressed && styles.pressed] : styles.card}
    >
      <View style={styles.avatar} accessible={false}>
        <CompanyLogo key={imageUrl} uri={imageUrl} />
      </View>
      <View style={styles.cardContent}>
        <View style={styles.cardHeading}>
          <Text style={styles.company}>{application.company}</Text>
          <View style={[styles.badge, { backgroundColor: badge.backgroundColor }]}>
            <Text style={[styles.status, { color: badge.color }]}>{application.status}</Text>
          </View>
        </View>
        <Text style={styles.position}>{application.position}</Text>
        <View style={styles.dateRow}>
          <FormIcon name="calendar" />
          <Text style={styles.date}>{formatDate(application.date)}</Text>
        </View>
      </View>
      {interactive && <Text style={styles.chevron} accessible={false}>›</Text>}
    </Container>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#F0EAE3', borderRadius: 16, borderWidth: 1, flexDirection: 'row', gap: 10, marginBottom: 10, paddingHorizontal: 12, paddingVertical: 14 },
  pressed: { opacity: 0.7 },
  avatar: { alignItems: 'center', alignSelf: 'flex-start', borderRadius: 12, justifyContent: 'center', height: 46, width: 46, backgroundColor: '#FFF8F0', overflow: 'hidden' },
  logo: { width: 46, height: 46 },
  cardContent: { flex: 1, minWidth: 0 },
  cardHeading: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 6 },
  company: { color: '#102D52', fontSize: 16, fontWeight: '700', flexGrow: 1, flexShrink: 1 },
  badge: { borderRadius: 12, paddingHorizontal: 9, paddingVertical: 5, maxWidth: '100%' },
  status: { fontSize: 11, fontWeight: '600' },
  position: { color: '#536680', fontSize: 13, lineHeight: 19, marginTop: 5 },
  dateRow: { alignItems: 'center', flexDirection: 'row', gap: 5, marginTop: 4 },
  date: { color: '#687A94', fontSize: 12, flexShrink: 1 },
  chevron: { color: '#748399', fontSize: 26 },
});
