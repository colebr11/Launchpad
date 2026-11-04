import { useLocalSearchParams } from 'expo-router';
import EditApplicationScreen from '../../screens/EditApplicationScreen';

export default function EditApplicationRoute() {
  const { id } = useLocalSearchParams();
  return <EditApplicationScreen key={String(id)} id={Array.isArray(id) ? id[0] : id} />;
}
