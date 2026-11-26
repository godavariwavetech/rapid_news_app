import React, { useEffect, useState } from 'react';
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
import { getPaymentDetails, updatePaymentDetails } from '../redux/reducers/wallet';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44;

const InputField = ({ label, value, onChangeText, placeholder, icon, keyboardType = 'default', theme, isDarkMode }) => (
  <View style={styles.inputContainer}>
    <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
    <View style={[styles.inputWrapper, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF', borderColor: isDarkMode ? '#333' : '#E8EAED' }]}>
      <Icon name={icon} size={20} color={theme.textSecondary} style={styles.inputIcon} />
      <TextInput
        style={[styles.input, { color: theme.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
    </View>
  </View>
);

const PaymentDetailsScreen = ({ navigation }) => {
  const { theme, isDarkMode } = useTheme();
  const dispatch = useDispatch();
  const { paymentDetails, paymentDetailsLoading } = useSelector((state) => state.wallet);

  const [upiId, setUpiId] = useState('');
  const [upiMobile, setUpiMobile] = useState('');
  const [paytmNumber, setPaytmNumber] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(getPaymentDetails());
  }, [dispatch]);

  // Prefill once the saved details load, without clobbering what the
  // reporter is actively typing on a later re-render.
  useEffect(() => {
    if (!paymentDetails) return;
    setUpiId(paymentDetails.upi_id || '');
    setUpiMobile(paymentDetails.upi_mobile || '');
    setPaytmNumber(paymentDetails.paytm_number || '');
  }, [paymentDetails]);

  const isVerified = Boolean(paymentDetails?.verified);

  const canSave = upiId.trim().length > 3 && upiMobile.trim().length === 10;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await dispatch(updatePaymentDetails({
        upi_id: upiId.trim(),
        upi_mobile: upiMobile.trim(),
        paytm_number: paytmNumber.trim() || null,
      })).unwrap();
      Alert.alert('సేవ్ అయింది', 'మీ పేమెంట్ వివరాలు సమర్పించబడ్డాయి. ధృవీకరణ తర్వాత విత్‌డ్రా చేయవచ్చు.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('సేవ్ విఫలమైంది', error?.message || error || 'దయచేసి మళ్లీ ప్రయత్నించండి.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

        <View style={[styles.header, { paddingTop: STATUS_BAR_HEIGHT + 8, backgroundColor: theme.background, borderBottomColor: theme.border }]}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={26} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>పేమెంట్ వివరాలు</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.verifyBadge, { backgroundColor: isVerified ? '#E8F5E9' : '#FDECEA' }]}>
            <Icon
              name={isVerified ? 'check-decagram' : 'alert-circle-outline'}
              size={18}
              color={isVerified ? '#1B873F' : '#C62828'}
            />
            <Text style={{ color: isVerified ? '#1B873F' : '#C62828', fontFamily: fonts.medium, fontSize: 13 }}>
              {isVerified ? 'ధృవీకరించబడింది' : 'ధృవీకరణ పెండింగ్‌లో ఉంది'}
            </Text>
          </View>

          <InputField
            label="UPI ID"
            value={upiId}
            onChangeText={setUpiId}
            placeholder="example@upi"
            icon="bank-outline"
            theme={theme}
            isDarkMode={isDarkMode}
          />
          <InputField
            label="UPI లింక్డ్ మొబైల్ నంబర్"
            value={upiMobile}
            onChangeText={(t) => setUpiMobile(t.replace(/[^0-9]/g, '').slice(0, 10))}
            placeholder="10-అంకెల మొబైల్ నంబర్"
            icon="phone-outline"
            keyboardType="number-pad"
            theme={theme}
            isDarkMode={isDarkMode}
          />
          <InputField
            label="Paytm నంబర్ (KYC వెరిఫైడ్, ఐచ్ఛికం)"
            value={paytmNumber}
            onChangeText={(t) => setPaytmNumber(t.replace(/[^0-9]/g, '').slice(0, 10))}
            placeholder="Paytm ఖాతా నంబర్"
            icon="wallet-outline"
            keyboardType="number-pad"
            theme={theme}
            isDarkMode={isDarkMode}
          />

          <View style={[styles.noteBox, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFBEE' }]}>
            <Icon name="information-outline" size={18} color={theme.primary} />
            <Text style={[styles.noteText, { color: theme.textSecondary }]}>
              విత్‌డ్రా ప్రాసెస్ చేయడానికి ముందు అడ్మిన్ మీ పేమెంట్ వివరాలను ధృవీకరిస్తారు. వివరాలను ఎప్పుడైనా అప్‌డేట్ చేసుకోవచ్చు.
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.footer, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: canSave ? theme.text : (isDarkMode ? '#333' : '#CCCCCC') }]}
            disabled={!canSave || saving}
            onPress={handleSave}>
            <Text style={[styles.saveButtonText, { color: canSave ? theme.background : theme.textSecondary }]}>
              {saving ? 'సేవ్ చేస్తోంది...' : 'సేవ్ చేయండి'}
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
  verifyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 16,
    marginBottom: 20,
  },
  inputContainer: { marginBottom: 18 },
  label: { fontSize: 13, fontFamily: fonts.bold, marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, fontFamily: fonts.medium },
  noteBox: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    marginBottom: 20,
  },
  noteText: { flex: 1, fontSize: 12, fontFamily: fonts.regular, lineHeight: 18 },
  footer: { padding: 16, borderTopWidth: 1 },
  saveButton: { borderRadius: 10, paddingVertical: 15, alignItems: 'center' },
  saveButtonText: { fontSize: 15, fontFamily: fonts.bold },
});

export default PaymentDetailsScreen;
