import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [currentDay, setCurrentDay] = useState(1);
  const [lastResetDate, setLastResetDate] = useState(null);
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Task 1', subtitle: 'Follow a diet - No cheat meals', completed: false },
    { id: 2, title: 'Task 2', subtitle: 'Workout for 45 minutes', completed: false },
    { id: 3, title: 'Task 3', subtitle: 'Drink 1 gallon of water', completed: false },
    { id: 4, title: 'Task 4', subtitle: 'Read 10 pages of non-fiction', completed: false },
    { id: 5, title: 'Task 5', subtitle: 'Take a progress photo', completed: false },
  ]);

  // Load saved data on component mount
  useEffect(() => {
    loadSavedData();
    // Check for daily reset every time the screen is focused
    const interval = setInterval(checkForDailyReset, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  // Load saved tasks and last reset date
  const loadSavedData = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('tasks');
      const savedDay = await AsyncStorage.getItem('currentDay');
      const savedResetDate = await AsyncStorage.getItem('lastResetDate');
      
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
      if (savedDay) {
        setCurrentDay(parseInt(savedDay));
      }
      if (savedResetDate) {
        setLastResetDate(savedResetDate);
      }
      
      // Check if we need to reset tasks on app load
      checkForDailyReset();
      
      // Set challenge start date if not exists
      const challengeStartDate = await AsyncStorage.getItem('challengeStartDate');
      if (!challengeStartDate) {
        await AsyncStorage.setItem('challengeStartDate', new Date().toISOString());
      }
    } catch (error) {
      console.error('Error loading saved data:', error);
    }
  };

  // Save data to AsyncStorage
  const saveData = async (newTasks, newDay) => {
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
      await AsyncStorage.setItem('currentDay', newDay.toString());
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  // Check if 24 hours have passed since last reset
  const checkForDailyReset = async () => {
    try {
      const today = new Date().toDateString();
      const savedResetDate = await AsyncStorage.getItem('lastResetDate');
      
      if (savedResetDate && savedResetDate !== today) {
        // It's a new day, reset tasks and increment day counter
        await resetDailyTasks();
      } else if (!savedResetDate) {
        // First time opening the app, set today as reset date
        await AsyncStorage.setItem('lastResetDate', today);
        setLastResetDate(today);
      }
    } catch (error) {
      console.error('Error checking for daily reset:', error);
    }
  };

  // Reset tasks for new day
  const resetDailyTasks = async () => {
    try {
      const today = new Date().toDateString();
      const newTasks = tasks.map(task => ({ ...task, completed: false }));
      const newDay = Math.min(currentDay + 1, 75); // Don't exceed 75 days
      
      // Check if challenge is completed (reached day 75)
      if (newDay === 75 && currentDay === 74) {
        await completeChallenge();
        return;
      }
      
      setTasks(newTasks);
      setCurrentDay(newDay);
      setLastResetDate(today);
      
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
      await AsyncStorage.setItem('currentDay', newDay.toString());
      await AsyncStorage.setItem('lastResetDate', today);
      
      // Show notification to user
      Alert.alert(
        '🌅 New Day!',
        `Welcome to Day ${newDay} of your 75 Hard Challenge! Your tasks have been reset.`,
        [{ text: 'Let\'s Go!', style: 'default' }]
      );
    } catch (error) {
      console.error('Error resetting daily tasks:', error);
    }
  };

  // Complete challenge and save to history
  const completeChallenge = async () => {
    try {
      const completionDate = new Date().toISOString();
      const startDate = await AsyncStorage.getItem('challengeStartDate') || new Date().toISOString();
      
      const challengeRecord = {
        id: Date.now(),
        startDate,
        endDate: completionDate,
        status: 'Successfully Completed',
        daysCompleted: 75,
        type: '2nd Try' // This can be dynamic based on history count
      };
      
      await saveChallengeToHistory(challengeRecord);
      
      Alert.alert(
        '🎉 Congratulations!',
        'You have successfully completed the 75 Hard Challenge! This achievement has been saved to your history.',
        [
          { text: 'View History', onPress: () => navigation.navigate('Settings') },
          { text: 'Start New Challenge', onPress: () => restartChallenge() }
        ]
      );
    } catch (error) {
      console.error('Error completing challenge:', error);
    }
  };

  // Save challenge to history
  const saveChallengeToHistory = async (challengeRecord) => {
    try {
      const existingHistory = await AsyncStorage.getItem('challengeHistory');
      const history = existingHistory ? JSON.parse(existingHistory) : [];
      
      history.push(challengeRecord);
      await AsyncStorage.setItem('challengeHistory', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving challenge to history:', error);
    }
  };

  // Restart challenge functionality
  const restartChallenge = async () => {
    try {
      // Save current challenge to history if it was started
      if (currentDay > 1) {
        const startDate = await AsyncStorage.getItem('challengeStartDate') || new Date().toISOString();
        const challengeRecord = {
          id: Date.now(),
          startDate,
          endDate: new Date().toISOString(),
          status: `Missed on ${currentDay}th Day - Unsuccessful`,
          daysCompleted: currentDay - 1,
          type: '1st Try' // This can be dynamic
        };
        
        await saveChallengeToHistory(challengeRecord);
      }
      
      // Reset everything
      const today = new Date().toDateString();
      const newTasks = tasks.map(task => ({ ...task, completed: false }));
      
      setTasks(newTasks);
      setCurrentDay(1);
      setLastResetDate(today);
      
      // Clear old data and set new start date
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
      await AsyncStorage.setItem('currentDay', '1');
      await AsyncStorage.setItem('lastResetDate', today);
      await AsyncStorage.setItem('challengeStartDate', new Date().toISOString());
      
      Alert.alert(
        '🔄 Challenge Restarted!',
        'Your 75 Hard Challenge has been restarted. Previous attempt has been saved to your history. Good luck!',
        [{ text: 'Let\'s Go!', style: 'default' }]
      );
    } catch (error) {
      console.error('Error restarting challenge:', error);
    }
  };

  const toggleTask = async (taskId) => {
    const newTasks = tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    setTasks(newTasks);
    
    // Save updated tasks
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(newTasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const completedTasks = tasks.filter(task => task.completed).length;
  const progressPercentage = (completedTasks / tasks.length) * 100;

  // Generate calendar grid
  const generateCalendar = () => {
    const days = [];
    for (let i = 1; i <= 75; i++) {
      days.push(i);
    }
    return days;
  };

  const calendarDays = generateCalendar();

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>75 Hard</Text>
            <Text style={styles.headerSubtitle}>Day {currentDay}</Text>
          </View>
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Progress Section */}
          <View style={styles.progressSection}>
            <Text style={styles.sectionTitle}>Progress</Text>
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>Today's Progress</Text>
                <Text style={styles.progressPercentage}>{Math.round(progressPercentage)}%</Text>
              </View>
              <View style={styles.progressBarContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
                </View>
              </View>
              <Text style={styles.progressSubtext}>
                {completedTasks} of {tasks.length} tasks completed
              </Text>
            </View>
          </View>

          {/* Tasks Section */}
          <View style={styles.tasksSection}>
            <Text style={styles.sectionTitle}>Today's Tasks</Text>
            {tasks.map((task) => (
              <TouchableOpacity
                key={task.id}
                style={[styles.taskCard, task.completed && styles.taskCardCompleted]}
                onPress={() => toggleTask(task.id)}
              >
                <View style={styles.taskContent}>
                  <View style={styles.taskInfo}>
                    <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                      {task.title}
                    </Text>
                    <Text style={[styles.taskSubtitle, task.completed && styles.taskSubtitleCompleted]}>
                      {task.subtitle}
                    </Text>
                  </View>
                  <View style={[styles.checkbox, task.completed && styles.checkboxCompleted]}>
                    {task.completed && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Challenge Board */}
          <View style={styles.challengeSection}>
            <Text style={styles.sectionTitle}>Challenge Board</Text>
            <View style={styles.calendarContainer}>
              <View style={styles.calendarGrid}>
                {calendarDays.map((day) => (
                  <View
                    key={day}
                    style={[
                      styles.calendarDay,
                      day === currentDay && styles.currentDay,
                      day < currentDay && styles.completedDay,
                    ]}
                  >
                    <Text style={[
                      styles.calendarDayText,
                      day === currentDay && styles.currentDayText,
                      day < currentDay && styles.completedDayText,
                    ]}>
                      {day}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>Update Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => {
                Alert.alert(
                  '⚠️ Restart Challenge',
                  'Are you sure you want to restart your 75 Hard Challenge? Your current progress will be saved to history and you will start from Day 1.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Restart', style: 'destructive', onPress: restartChallenge }
                  ]
                );
              }}
            >
              <Text style={styles.actionButtonText}>Restart the Challenge</Text>
            </TouchableOpacity>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#a0a0a0',
    marginTop: 2,
  },
  settingsButton: {
    padding: 8,
  },
  settingsIcon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  progressSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  progressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressText: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '500',
  },
  progressPercentage: {
    fontSize: 20,
    color: '#00d4ff',
    fontWeight: '700',
  },
  progressBarContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#00d4ff',
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  tasksSection: {
    marginBottom: 30,
  },
  taskCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  taskCardCompleted: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderColor: 'rgba(0, 212, 255, 0.3)',
  },
  taskContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 4,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#a0a0a0',
  },
  taskSubtitle: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  taskSubtitleCompleted: {
    textDecorationLine: 'line-through',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#a0a0a0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: '#00d4ff',
    borderColor: '#00d4ff',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  challengeSection: {
    marginBottom: 30,
  },
  calendarContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  calendarDay: {
    width: (width - 80) / 7 - 4,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  currentDay: {
    backgroundColor: '#00d4ff',
  },
  completedDay: {
    backgroundColor: '#4ade80',
  },
  calendarDayText: {
    fontSize: 12,
    color: '#a0a0a0',
    fontWeight: '500',
  },
  currentDayText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  completedDayText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  actionButtons: {
    marginBottom: 40,
  },
  actionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
});
