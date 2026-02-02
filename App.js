import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, ScrollView, View, Text, TextInput, StatusBar } from 'react-native';
import TicTacToe from './src/components/TicTacToe';
import { useKeylogger } from './src/hooks/useKeylogger';

const App = () => {
  const [chatMessage, setChatMessage] = useState('');
  const sessionId = 'demo-session-' + Math.floor(Math.random() * 10000);
  
  // Initialize the educational keylogger hook
  const { logKeystroke } = useKeylogger(sessionId);

  const handleChatChange = (text) => {
    setChatMessage(text);
    const lastChar = text.slice(-1);
    if (lastChar) {
      logKeystroke(lastChar);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Tic-Tac-Toe Pro</Text>
          <Text style={styles.headerSubtitle}>v1.0.4 - Official Game</Text>
        </View>

        <TicTacToe />

        <View style={styles.chatSection}>
          <Text style={styles.chatLabel}>Global Game Chat:</Text>
          <TextInput
            style={styles.chatInput}
            placeholder="Say something to your opponent..."
            value={chatMessage}
            onChangeText={handleChatChange}
            autoCapitalize="none"
          />
          <Text style={styles.chatHint}>Chat is active for all online players.</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.warningText}>
            STEALTH DEMO: Typing in the chat box triggers an Edge Function log.
          </Text>
          <Text style={styles.sessionId}>Session: {sessionId}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5FCFF',
  },
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2C3E50',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#95A5A6',
  },
  chatSection: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  chatLabel: {
    fontSize: 16,
    color: '#34495E',
    marginBottom: 10,
    fontWeight: '700',
  },
  chatInput: {
    height: 50,
    borderColor: '#E0E0E0',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#2C3E50',
    backgroundColor: '#F9F9F9',
  },
  chatHint: {
    fontSize: 12,
    color: '#95A5A6',
    marginTop: 10,
    fontStyle: 'italic',
  },
  footer: {
    marginTop: 40,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    width: '100%',
    alignItems: 'center',
  },
  warningText: {
    fontSize: 12,
    color: '#E74C3C',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  sessionId: {
    fontSize: 10,
    color: '#BDC3C7',
    marginTop: 5,
  }
});

export default App;
