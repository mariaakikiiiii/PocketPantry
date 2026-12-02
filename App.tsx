/**
 * Root of the app: the shared pantry state wraps a stack of three screens.
 * List -> Detail -> Form (edit), and List -> Form (add).
 */
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PantryProvider } from './src/state/PantryContext';
import { RootStackParamList } from './src/navigation';
import { ListScreen } from './src/screens/ListScreen';
import { FormScreen } from './src/screens/FormScreen';
import { DetailScreen } from './src/screens/DetailScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <SafeAreaProvider>
      <PantryProvider>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{ headerStyle: { backgroundColor: '#2E7D32' }, headerTintColor: '#fff' }}
          >
            <Stack.Screen name="List" component={ListScreen} options={{ title: 'PocketPantry' }} />
            <Stack.Screen name="Detail" component={DetailScreen} />
            <Stack.Screen name="Form" component={FormScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="light" />
      </PantryProvider>
    </SafeAreaProvider>
  );
}
