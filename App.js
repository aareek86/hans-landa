import React, { useState } from 'react';
import { 
  SafeAreaView, 
  StyleSheet, 
  ScrollView, 
  View, 
  Text, 
  TouchableOpacity, 
  StatusBar, 
  Linking, 
  Platform,
  NativeModules
} from 'react-native';

const { KeyboardModule } = NativeModules;

const App = () => {
  const [activated, setActivated] = useState(false);

  const openSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent('android.settings.INPUT_METHOD_SETTINGS');
    }
  };

  const openKeyboardPicker = () => {
    if (Platform.OS === 'android' && KeyboardModule) {
      KeyboardModule.showPicker();
      setActivated(true);
    } else {
      alert("After enabling, tap the 'Keyboard' icon in your notifications bar while typing to switch to Batman Pro.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.mainContent}>
        <View style={styles.header}>
          <Text style={styles.logo}>🦇 Batman Pro</Text>
          <Text style={styles.tagline}>Premium Keyboard Experience</Text>
        </View>

        <View style={styles.setupContainer}>
          <View style={styles.setupCard}>
            <Text style={styles.sectionTitle}>Activation Steps</Text>
            
            <TouchableOpacity style={styles.setupButton} onPress={openSettings}>
              <View style={styles.stepNumber}><Text style={styles.stepText}>1</Text></View>
              <Text style={styles.setupButtonText}>Enable in System Settings</Text>
              <Text style={styles.chevron}>→</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.setupButton} onPress={openKeyboardPicker}>
              <View style={styles.stepNumber}><Text style={styles.stepText}>2</Text></View>
              <Text style={styles.setupButtonText}>Switch to Batman Keyboard</Text>
              <Text style={styles.chevron}>→</Text>
            </TouchableOpacity>
          </View>
          
        </View>
        <Text style={styles.footerNote}>Version 1.0.6</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 40,
    fontWeight: '900',
    color: '#F8FAFC',
    letterSpacing: 2,
    textShadowColor: 'rgba(6, 182, 212, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  tagline: {
    color: '#06B6D4',
    fontSize: 14,
    marginTop: 8,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  setupContainer: {
    width: '100%',
  },
  setupCard: {
    backgroundColor: '#0F172A',
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    borderColor: '#1E293B',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 25,
    textAlign: 'center',
    letterSpacing: 1,
  },
  setupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  stepNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
    borderWidth: 1,
    borderColor: '#334155',
  },
  stepText: {
    color: '#06B6D4',
    fontWeight: '900',
    fontSize: 16,
  },
  setupButtonText: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '700',
  },
  chevron: {
    color: '#334155',
    fontSize: 22,
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginVertical: 5,
    marginHorizontal: 10,
  },
  statusBox: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    padding: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  statusLabel: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
    marginRight: 8,
  },
  statusReady: {
    color: '#F43F5E',
    fontWeight: '900',
    fontSize: 12,
  },
  statusActive: {
    color: '#10B981',
    fontWeight: '900',
    fontSize: 12,
  },
  footerNote: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
  }
});

export default App;
