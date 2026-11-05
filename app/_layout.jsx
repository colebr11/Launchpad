import { router, Stack } from 'expo-router';
import { Pressable, Text } from 'react-native';

/** @param {{ tintColor?: import('react-native').ColorValue }} props */
function LaunchpadTitle({ tintColor }) {
  return <Text numberOfLines={1} style={{ color: tintColor, fontSize: 17, fontWeight: '600' }}>Launchpad</Text>;
}

export default function RootLayout() {
  return (
    <Stack id="Launchpad" screenOptions={{ headerBackButtonDisplayMode: 'default', headerBackTitleStyle: { fontSize: 14 } }}>
      <Stack.Screen name="index" options={{ title: 'Home', headerShown: false }} />
      <Stack.Screen name="applications" options={{
        title: 'Applications',
        headerTitle: LaunchpadTitle,
        headerStyle: { backgroundColor: '#1769D2' },
        headerTintColor: '#FFFFFF',
        headerShadowVisible: false,
        headerRight: () => (
          <Pressable accessibilityRole="button" accessibilityLabel="Add application" onPress={() => router.push('/add')} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 30 }}>＋</Text>
          </Pressable>
        ),
      }} />
      <Stack.Screen name="add" options={{ title: 'Add Application', headerTitle: LaunchpadTitle, headerStyle: { backgroundColor: '#1769D2' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
      <Stack.Screen name="application/[id]" options={{ title: 'Application Details', headerStyle: { backgroundColor: '#1769D2' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
      <Stack.Screen name="edit/[id]" options={{ title: 'Edit Application', headerStyle: { backgroundColor: '#1769D2' }, headerTintColor: '#FFFFFF', headerShadowVisible: false }} />
    </Stack>
  );
}
