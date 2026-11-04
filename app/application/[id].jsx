import { useLocalSearchParams } from 'expo-router';
import ApplicationDetailsScreen from '../../screens/ApplicationDetailsScreen';

export default function ApplicationDetailsRoute() {
  const { id } = useLocalSearchParams();
  return <ApplicationDetailsScreen id={Array.isArray(id) ? id[0] : id} />;
}
