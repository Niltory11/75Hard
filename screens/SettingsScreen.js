import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePlacement } from 'expo-superwall';

export default function SettingsScreen({ navigation }) {
  const [challengeHistory, setChallengeHistory] = useState([]);
  const [userName, setUserName] = useState('Challenge Taker');
  const [isEditingName, setIsEditingName] = useState(false);

  const { registerPlacement } = usePlacement({
    onError: (err) => console.error('Superwall placement error:', err),
    onPresent: (info) => console.log('Superwall presented:', info?.placement?.identifier),
    onDismiss: (info, result) => console.log('Superwall dismissed:', result),
  });

  useEffect(() => {
    loadChallengeHistory();
    loadUserName();
  }, []);

  const loadChallengeHistory = async () => {
    try {
      const history = await AsyncStorage.getItem('challengeHistory');
      if (history) {
        setChallengeHistory(JSON.parse(history));
      }
    } catch (error) {
      console.error('Error loading challenge history:', error);
    }
  };

  const loadUserName = async () => {
    try {
      const savedName = await AsyncStorage.getItem('userName');
      if (savedName) {
        setUserName(savedName);
      }
    } catch (error) {
      console.error('Error loading user name:', error);
    }
  };

  const saveUserName = async (newName) => {
    try {
      await AsyncStorage.setItem('userName', newName);
      setUserName(newName);
      setIsEditingName(false);
    } catch (error) {
      console.error('Error saving user name:', error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const restartChallenge = async () => {
    Alert.alert(
      '⚠️ Restart Challenge',
      'Are you sure you want to restart your 75 Hard Challenge? Your current progress will be saved to history.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Restart', 
          style: 'destructive', 
          onPress: () => {
            navigation.navigate('Home');
            // The restart logic will be handled in HomeScreen
          }
        }
      ]
    );
  };

  const settingsOptions = [
    { title: 'Profile', subtitle: 'Edit your personal information', icon: '👤' },
    { title: 'Notifications', subtitle: 'Manage your notification preferences', icon: '🔔' },
    { title: 'Privacy', subtitle: 'Privacy and data settings', icon: '🔒' },
    { title: 'Support', subtitle: 'Get help and contact support', icon: '💬' },
    { title: 'About', subtitle: 'App version and information', icon: 'ℹ️' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Profile Section */}
          <View style={styles.profileSection}>
            <TouchableOpacity style={styles.profileAvatar}>
              <Text style={styles.profileAvatarText}>👤</Text>
            </TouchableOpacity>
            
            {isEditingName ? (
              <View style={styles.nameEditContainer}>
                <TextInput
                  style={styles.nameInput}
                  value={userName}
                  onChangeText={setUserName}
                  onBlur={() => saveUserName(userName)}
                  onSubmitEditing={() => saveUserName(userName)}
                  autoFocus
                  selectTextOnFocus
                />
              </View>
            ) : (
              <TouchableOpacity onPress={() => setIsEditingName(true)}>
                <Text style={styles.profileName}>{userName}</Text>
              </TouchableOpacity>
            )}
            
            <Text style={styles.profileEmail}>user@example.com</Text>
          </View>

          {/* Challenge History Section */}
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>History</Text>
            {challengeHistory.length > 0 ? (
              <>
                {challengeHistory.map((challenge, index) => (
                  <View 
                    key={challenge.id} 
                    style={[
                      styles.historyCard,
                      challenge.status.includes('Successfully') 
                        ? styles.successCard 
                        : styles.failureCard
                    ]}
                  >
                    <Text style={styles.historyType}>{challenge.type}</Text>
                    <Text style={styles.historyDate}>
                      From {formatDate(challenge.startDate)} till {formatDate(challenge.endDate)}
                    </Text>
                    <Text style={[
                      styles.historyStatus,
                      challenge.status.includes('Successfully') 
                        ? styles.successText 
                        : styles.failureText
                    ]}>
                      {challenge.status}
                    </Text>
                  </View>
                ))}
                
                {/* History Summary */}
                <View style={styles.historySummary}>
                  <Text style={styles.summaryText}>
                    Total Attempts: {challengeHistory.length} | 
                    Successful: {challengeHistory.filter(c => c.status.includes('Successfully')).length} | 
                    Incomplete: {challengeHistory.filter(c => !c.status.includes('Successfully')).length}
                  </Text>
                </View>
              </>
            ) : (
              <View style={styles.noHistoryCard}>
                <Text style={styles.noHistoryIcon}>📈</Text>
                <Text style={styles.noHistoryTitle}>No Challenge History Yet</Text>
                <Text style={styles.noHistoryText}>
                  Your challenge attempts will appear here. Complete or restart a challenge to see your history.
                </Text>
              </View>
            )}
          </View>

          {/* Settings Options */}
          <View style={styles.settingsSection}>
            {settingsOptions.map((option, index) => (
              <TouchableOpacity key={index} style={styles.settingItem}>
                <View style={styles.settingIcon}>
                  <Text style={styles.settingIconText}>{option.icon}</Text>
                </View>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>{option.title}</Text>
                  <Text style={styles.settingSubtitle}>{option.subtitle}</Text>
                </View>
                <Text style={styles.settingArrow}>→</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionSection}>
            <TouchableOpacity 
              style={styles.upgradeButton}
              onPress={async () => {
                try {
                  await registerPlacement({ placement: 'settings_upgrade' });
                } catch (e) {
                  console.error('Failed to present paywall:', e);
                }
              }}
            >
              <LinearGradient
                colors={['#00d4ff', '#0099cc']}
                style={styles.upgradeGradient}
              >
                <Text style={styles.upgradeButtonText}>Show Paywall (Test)</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.upgradeButton}>
              <LinearGradient
                colors={['#00d4ff', '#0099cc']}
                style={styles.upgradeGradient}
              >
                <Text style={styles.upgradeButtonText}>Update to Pro</Text>
              </LinearGradient>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.restartButton}
              onPress={restartChallenge}
            >
              <Text style={styles.restartButtonText}>Restart the Challenge</Text>
            </TouchableOpacity>
          </View>

          {/* Danger Zone */}
          <View style={styles.dangerSection}>
            <TouchableOpacity style={styles.dangerButton}>
              <Text style={styles.dangerButtonText}>Delete Account</Text>
            </TouchableOpacity>
          </View>

          {/* App Version */}
          <View style={styles.versionSection}>
            <Text style={styles.versionText}>75 Hard v1.0.0</Text>
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 30,
    marginBottom: 20,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  profileAvatarText: {
    fontSize: 40,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: '#a0a0a0',
  },
  settingsSection: {
    marginBottom: 30,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingIconText: {
    fontSize: 20,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  settingArrow: {
    fontSize: 18,
    color: '#a0a0a0',
  },
  nameEditContainer: {
    marginBottom: 8,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#00d4ff',
  },
  historySection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  historyCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  successCard: {
    backgroundColor: 'rgba(76, 222, 128, 0.1)',
    borderColor: 'rgba(76, 222, 128, 0.3)',
  },
  failureCard: {
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
    borderColor: 'rgba(255, 68, 68, 0.3)',
  },
  historyType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 14,
    color: '#a0a0a0',
    marginBottom: 4,
  },
  historyStatus: {
    fontSize: 14,
    fontWeight: '500',
  },
  successText: {
    color: '#4ade80',
  },
  failureText: {
    color: '#ff4444',
  },
  historySummary: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.2)',
  },
  summaryText: {
    fontSize: 12,
    color: '#00d4ff',
    textAlign: 'center',
    fontWeight: '500',
  },
  noHistoryCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  noHistoryIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  noHistoryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
    textAlign: 'center',
  },
  noHistoryText: {
    fontSize: 14,
    color: '#a0a0a0',
    textAlign: 'center',
    lineHeight: 20,
  },
  actionSection: {
    marginBottom: 30,
  },
  upgradeButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  upgradeGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  upgradeButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  restartButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  restartButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  dangerSection: {
    marginBottom: 30,
  },
  dangerButton: {
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 68, 68, 0.3)',
  },
  dangerButtonText: {
    color: '#ff4444',
    fontSize: 16,
    fontWeight: '500',
  },
  versionSection: {
    alignItems: 'center',
    paddingBottom: 40,
  },
  versionText: {
    fontSize: 14,
    color: '#666',
    letterSpacing: 1,
  },
});
