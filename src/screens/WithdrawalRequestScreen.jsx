import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  ScrollView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { useTheme } from '../context/ThemeContext';
import { fonts } from '../config/theme';
import { requestWithdrawal } from '../redux/reducers/wallet';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44;

const WithdrawalRequestScreen = ({ navigation }) => {
  const { theme, isDarkMode } = useTheme();
  const dispatch = useDispatch();
  const { availableBalance, minWithdrawalCoins } = useSelector((state) => state.wallet);
  const MIN_WITHDRAWAL_COINS = minWithdrawalCoins || 500;

  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const numericAmount = Number(amount) || 0;
  const belowMinimum = numericAmount > 0 && numericAmount < MIN_WITHDRAWAL_COINS;
  const aboveBalance = numericAmount > availableBalance;
  const canSubmit =
    availableBalance >= MIN_WITHDRAWAL_COINS &&
    numericAmount >= MIN_WITHDRAWAL_COINS &&
    numericAmount <= availableBalance;

  const handleWithdrawAll = () => {
    setAmount(String(availableBalance));
  };

  const handleSubmit = async () => {
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    try {
      await dispatch(requestWithdrawal(numericAmount)).unwrap();
      Alert.alert(
        'రిక్వెస్ట్ సమర్పించబడింది',
        `మీ ${numericAmount} Coins విత్‌డ్రా రిక్వెస్ట్ స్వీకరించబడింది. 24 గంటల్లో ప్రాసెస్ చేయబడుతుంది.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('రిక్వెస్ట్ విఫలమైంది', error?.message || error || 'దయచేసి మళ్లీ ప్రయత్నించండి.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

        <View style={[styles.header, { paddingTop: STATUS_BAR_HEIGHT + 8, backgroundColor: theme.background, borderBottomColor: theme.border }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={26} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>విత్‌డ్రా రిక్వెస్ట్</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.balanceCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#000' }]}>
            <Text style={styles.balanceLabel}>అందుబాటులో ఉన్న బ్యాలెన్స్</Text>
            <Text style={styles.balanceValue}>{availableBalance} Coins</Text>
            <Text style={styles.balanceSubtext}>1 Coin = ₹1 · ₹{availableBalance}</Text>
          </View>

          <View style={styles.formSection}>
            <Text style={[styles.label, { color: theme.text }]}>విత్‌డ్రా చేయాల్సిన Coins</Text>
            <View style={[styles.inputWrapper, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF', borderColor: isDarkMode ? '#333' : '#E8EAED' }]}>
              <TextInput
                style={[styles.input, { color: theme.text }]}
                value={amount}
                onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ''))}
                placeholder={`కనీసం ${MIN_WITHDRAWAL_COINS}`}
                placeholderTextColor={theme.textSecondary}
                keyboardType="number-pad"
              />
              <TouchableOpacity onPress={handleWithdrawAll} style={styles.maxButton}>
                <Text style={[styles.maxButtonText, { color: theme.primary }]}>అన్నీ</Text>
              </TouchableOpacity>
            </View>

            {belowMinimum && (
              <Text style={[styles.errorText, { color: theme.error }]}>
                కనీస విత్‌డ్రా పరిమితి {MIN_WITHDRAWAL_COINS} Coins (₹{MIN_WITHDRAWAL_COINS}).
              </Text>
            )}
            {aboveBalance && (
              <Text style={[styles.errorText, { color: theme.error }]}>
                మీ అందుబాటులో ఉన్న బ్యాలెన్స్ కంటే ఎక్కువ కోరలేరు.
              </Text>
            )}
            {availableBalance < MIN_WITHDRAWAL_COINS && (
              <Text style={[styles.errorText, { color: theme.error }]}>
                విత్‌డ్రా చేయడానికి కనీసం {MIN_WITHDRAWAL_COINS} Coins సంపాదించాలి.
              </Text>
            )}
          </View>

          <View style={[styles.noteBox, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFBEE' }]}>
            <Icon name="information-outline" size={18} color={theme.primary} />
            <Text style={[styles.noteText, { color: theme.textSecondary }]}>
              రిక్వెస్ట్ పెట్టిన వెంటనే ఈ Coins లాక్ అవుతాయి, మళ్లీ విత్‌డ్రా రిక్వెస్ట్ చేయలేరు. అడ్మిన్ 24 గంటల్లో మాన్యువల్‌గా UPI/బ్యాంక్ ట్రాన్స్‌ఫర్ ద్వారా పేమెంట్ ప్రాసెస్ చేస్తారు.
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: canSubmit ? theme.text : (isDarkMode ? '#333' : '#CCCCCC') },
            ]}
            disabled={!canSubmit || submitting}
            onPress={handleSubmit}>
            <Text style={[styles.submitButtonText, { color: canSubmit ? theme.background : theme.textSecondary }]}>
              {submitting ? 'సమర్పిస్తోంది...' : 'రిక్వెస్ట్ సమర్పించండి'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 19, fontFamily: fonts.bold, marginLeft: 12 },
  content: { flex: 1, paddingHorizontal: 16 },
  balanceCard: {
    borderRadius: 10,
    padding: 20,
    marginTop: 16,
    alignItems: 'center',
  },
  balanceLabel: { color: '#999', fontSize: 13, fontFamily: fonts.medium },
  balanceValue: { color: '#FFF', fontSize: 28, fontFamily: fonts.bold, marginTop: 6 },
  balanceSubtext: { color: '#999', fontSize: 12, fontFamily: fonts.regular, marginTop: 4 },
  formSection: { marginTop: 24 },
  label: { fontSize: 14, fontFamily: fonts.bold, marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 16, fontFamily: fonts.medium },
  maxButton: { paddingVertical: 8, paddingHorizontal: 10 },
  maxButtonText: { fontSize: 13, fontFamily: fonts.bold },
  errorText: { fontSize: 12, fontFamily: fonts.regular, marginTop: 8 },
  noteBox: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 12,
    padding: 14,
    marginTop: 24,
    marginBottom: 20,
  },
  noteText: { flex: 1, fontSize: 12, fontFamily: fonts.regular, lineHeight: 18 },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  submitButton: {
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  submitButtonText: { fontSize: 15, fontFamily: fonts.bold },
});

export default WithdrawalRequestScreen;
