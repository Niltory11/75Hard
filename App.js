import React from 'react';
import AppNavigator from './navigation/AppNavigator';
import { SuperwallProvider } from 'expo-superwall';

export default function App() {
  return (
    <SuperwallProvider
      apiKeys={{
        ios: 'pk_mQNJWuikMwyCrkeNAN5xr',
        android: 'pk_mQNJWuikMwyCrkeNAN5xr',
        web: 'pk_mQNJWuikMwyCrkeNAN5xr',
      }}
    >
      <AppNavigator />
    </SuperwallProvider>
  );
}


// 🔄 Next Steps Available
// When you're ready, we can:

// Add the paywall screen integration
// Implement data persistence (save progress)
// Add photo capture functionality
// Enhance the UI with more animations
// Add notification reminders
// Integrate with backend services