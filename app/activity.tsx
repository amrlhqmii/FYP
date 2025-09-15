import React, { useEffect, useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import translationData from '@/assets/data/translations';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ThemeContext } from '@/components/ui/ThemeContext';
import i18n from '../components/localization/i18n';
import { auth, db } from '@/firebaseConfig';
import { collection, addDoc, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

interface QuizQuestion {
  melayu_moden: string;
  dialek_kelantan: string;
}

interface ScoreHistory {
  score: number;
  timestamp: Date;
}

export default function ActivityScreen() {
  const router = useRouter();
  const { theme } = useContext(ThemeContext);
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  const [hasStarted, setHasStarted] = useState(false);
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [questionCount, setQuestionCount] = useState(0);
  const [isSessionOver, setIsSessionOver] = useState(false);
  const [scoreHistory, setScoreHistory] = useState<ScoreHistory[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        await loadScoreHistory(user.uid);
      } else {
        setUserId(null);
        setScoreHistory([]);
      }
      setLoadingHistory(false);
    });

    return () => unsubscribe();
  }, []);

  const loadScoreHistory = async (uid: string) => {
    try {
      const scoresRef = collection(db, 'quizAttempts');
      const q = query(
        scoresRef,
        where('userId', '==', uid),
        orderBy('timestamp', 'desc'),
        limit(5)
      );
      
      const querySnapshot = await getDocs(q);
      const history = querySnapshot.docs.map(doc => ({
        score: doc.data().score,
        timestamp: doc.data().timestamp.toDate()
      }));
      
      setScoreHistory(history);
    } catch (error) {
      console.error('Error loading score history:', error);
    }
  };

  const saveScoreToHistory = async (newScore: number) => {
    if (!userId) return;

    try {
      await addDoc(collection(db, 'quizAttempts'), {
        userId,
        score: newScore,
        timestamp: new Date()
      });
      
      // Refresh the history
      await loadScoreHistory(userId);
    } catch (error) {
      console.error('Error saving score:', error);
    }
  };

  const capitalizeFirstChar = (str: string): string => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const startActivity = () => {
    setHasStarted(true);
    setScore(0);
    setQuestionCount(0);
    setIsSessionOver(false);
    generateNewQuestion();
  };

  const generateNewQuestion = () => {
    setSelectedAnswer('');
    setFeedback('');

    const allWords = Object.values(translationData).flat();
    const filteredWords = allWords.filter(entry => entry.melayu_moden && entry.dialek_kelantan);
    const randomEntry = filteredWords[Math.floor(Math.random() * filteredWords.length)];

    const correct = randomEntry.dialek_kelantan;
    setQuestion(randomEntry);
    setCorrectAnswer(capitalizeFirstChar(correct));

    let options = [correct];
    while (options.length < 4) {
      const randomOption = filteredWords[Math.floor(Math.random() * filteredWords.length)].dialek_kelantan;
      if (!options.includes(randomOption)) {
        options.push(randomOption);
      }
    }

    const shuffledOptions = options
      .map(opt => capitalizeFirstChar(opt))
      .sort(() => Math.random() - 0.5);

    setOptions(shuffledOptions);
  };

  const handleAnswer = (selected: string) => {
    setSelectedAnswer(selected);
    if (selected === correctAnswer) {
      setScore(prev => prev + 1);
      setFeedback(i18n.t('correct_feedback'));
    } else {
      setFeedback(i18n.t('incorrect_feedback', { answer: correctAnswer }));
    }

    setTimeout(() => {
      const nextCount = questionCount + 1;
      setQuestionCount(nextCount);

      if (nextCount >= 10) {
        const finalScore = score + (selected === correctAnswer ? 1 : 0);
        saveScoreToHistory(finalScore);
        setIsSessionOver(true);
      } else {
        generateNewQuestion();
      }
    }, 1500);
  };

  const getFinalMessage = () => {
    if (score >= 8) {
      return i18n.t('final_excellent');
    } else if (score <= 3) {
      return i18n.t('final_try_again');
    } else {
      return i18n.t('final_average');
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backArrow} onPress={() => router.push('/pilihan')}>
        <Ionicons name="arrow-back" size={24} color={isDark ? '#fff' : '#921A40'} />
      </TouchableOpacity>

      <View style={styles.header}>
        <Text style={styles.title}>{i18n.t('title')}</Text>  
      </View>

      {!hasStarted ? (
        <View style={styles.startContainer}>
          <Text style={styles.introText}>
            {i18n.t('intro')}
          </Text>
          <TouchableOpacity style={styles.startButton} onPress={startActivity}>
            <Text style={styles.startButtonText}>{i18n.t('start_button')}</Text>  
          </TouchableOpacity>
          
          {/* Score History Section */}
          {loadingHistory ? (
            <Text style={styles.loadingText}>{i18n.t('loading_history')}</Text>
          ) : userId ? (
            scoreHistory.length > 0 ? (
              <View style={styles.historyContainer}>
                <Text style={styles.historyTitle}>{i18n.t('score_history')}</Text>
              <View style={styles.historyListContainer}>
                {scoreHistory.map((attempt, index) => (
                  <View key={index} style={styles.scoreBadge}>
                    <Text style={styles.scoreBadgeText}>{attempt.score}/10</Text>
                    <Text style={styles.scoreDateText}>
                      {formatDate(attempt.timestamp)}
                    </Text>
                  </View>
                ))}
              </View>
              </View>
            ) : (
              <Text style={styles.noHistoryText}>{i18n.t('no_history')}</Text>
            )
          ) : (
            <Text style={styles.authPromptText}>{i18n.t('not_signed_in_history')}</Text>
          )}
        </View>
      ) : isSessionOver ? (
        <View style={styles.startContainer}>
          <Text style={styles.introText}>{i18n.t('final_score', { score })}</Text>  
          <Text style={[styles.feedbackText, { marginVertical: 20 }]}>{getFinalMessage()}</Text>
          <TouchableOpacity style={styles.startButton} onPress={() => router.push('/activity')}>
            <Text style={styles.startButtonText}>{i18n.t('restart_button')}</Text>  
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.scoreText}>
            {i18n.t('progress', { current: questionCount + 1, total: 10, score })} 
          </Text>

          {question && (
            <>
              <Text style={styles.questionText}>
                {i18n.t('questions', { word: question.melayu_moden })}  
              </Text>

              {options.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleAnswer(option)}
                  disabled={!!selectedAnswer}
                  style={[
                    styles.optionCard,
                    selectedAnswer === option
                      ? option === correctAnswer
                        ? styles.correctCard
                        : styles.incorrectCard
                      : isDark
                      ? styles.darkCard
                      : styles.lightCard
                  ]}
                >
                  <Text style={styles.optionText}>{option}</Text>
                </TouchableOpacity>
              ))}

              {feedback !== '' && (
                <Text style={styles.feedbackText}>{feedback}</Text>
              )}
            </>
          )}
        </>
      )}
    </View>
  );
}

const getStyles = (isDark: boolean) =>
  StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
      paddingTop: 90,
      backgroundColor: isDark ? '#121212' : '#fff'
    },
    backArrow: {
      position: 'absolute',
      top: 60,
      left: 20,
      zIndex: 10,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: '900',
      color: isDark ? '#fff' : '#921A40',
    },
    startContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
    },
    introText: {
      fontSize: 20,
      fontWeight: '600',
      textAlign: 'center',
      marginBottom: 20,
      color: isDark ? '#fff' : '#000'
    },
    startButton: {
      backgroundColor: '#921A40',
      paddingVertical: 14,
      paddingHorizontal: 32,
      borderRadius: 14,
      marginBottom: 20,
    },
    startButtonText: {
      color: '#fff',
      fontSize: 18,
      fontWeight: '600',
    },
    scoreText: {
      fontSize: 16,
      fontWeight: '500',
      marginBottom: 20,
      textAlign: 'right',
      color: isDark ? '#fff' : '#000'
    },
    questionText: {
      fontSize: 20,
      fontWeight: '600',
      marginBottom: 20,
      textAlign: 'center',
      color: isDark ? '#fff' : '#000'
    },
    optionCard: {
      padding: 16,
      borderRadius: 12,
      marginBottom: 12,
      alignItems: 'center',
    },
    optionText: {
      fontSize: 16,
      fontWeight: '500',
      color: isDark ? '#fff' : '#000'
    },
    lightCard: {
      backgroundColor: '#f2f2f2',
    },
    darkCard: {
      backgroundColor: '#2c2c2c',
    },
    correctCard: {
      backgroundColor: '#4CAF50',
    },
    incorrectCard: {
      backgroundColor: '#f44336',
    },
    feedbackText: {
      marginTop: 15,
      fontSize: 16,
      fontWeight: '600',
      textAlign: 'center',
      color: isDark ? '#fff' : '#000'
    },
    // History styles
    historyContainer: {
      marginTop: 20,
      alignItems: 'center',
      width: '100%',
    },
    historyTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 10,
      color: isDark ? '#fff' : '#000'
    },
    historyScrollContainer: {
      paddingHorizontal: 10,
    },
historyListContainer: {
  width: '100%',
  alignItems: 'center',
  gap: 10, // adds spacing between badges
},
scoreBadge: {
  backgroundColor: isDark ? '#921A40' : '#921A40',
  borderRadius: 12,
  paddingVertical: 12,
  paddingHorizontal: 16,
  marginVertical: 5,
  width: '90%',
  alignItems: 'center',
  justifyContent: 'center',
},
    scoreBadgeText: {
      color: '#fff',
      fontWeight: '600',
      fontSize: 16,
    },
    scoreDateText: {
      color: '#fff',
      fontSize: 10,
      marginTop: 4,
      opacity: 0.8,
    },
    loadingText: {
      color: isDark ? '#aaa' : '#666',
      marginTop: 20,
    },
    noHistoryText: {
      color: isDark ? '#aaa' : '#666',
      marginTop: 20,
      fontStyle: 'italic',
    },
    authPromptText: {
      color: isDark ? '#aaa' : '#666',
      marginTop: 20,
      textAlign: 'center',
      paddingHorizontal: 20,
    },
  });