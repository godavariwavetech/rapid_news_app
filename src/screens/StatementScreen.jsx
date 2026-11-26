import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { useTheme } from '../context/ThemeContext';
import { fonts } from '../config/theme';
import { getWalletStatement } from '../redux/reducers/wallet';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44;

const formatDate = (iso) => {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
};

const StatusChip = ({ status, theme, isDarkMode }) => {
  const map = {
    PENDING: { bg: '#FFF8E1', fg: '#B07D0A' },
    APPROVED: { bg: '#E3F2FD', fg: '#1565C0' },
    PAID: { bg: '#E8F5E9', fg: '#1B873F' },
    REJECTED: { bg: '#FDECEA', fg: '#C62828' },
  };
  const c = map[status] || map.PENDING;
  return (
    <View style={[styles.statusChip, { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.08)' : c.bg }]}>
      <Text style={[styles.statusChipText, { color: isDarkMode ? theme.text : c.fg }]}>{status}</Text>
    </View>
  );
};

const StatementScreen = ({ navigation }) => {
  const { theme, isDarkMode } = useTheme();
  const dispatch = useDispatch();
  const { statement, statementLoading } = useSelector((state) => state.wallet);
  const [filter, setFilter] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => {
    dispatch(getWalletStatement({ page: 1, limit: 50 }));
  }, [dispatch]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(getWalletStatement({ page: 1, limit: 50 }));
    setRefreshing(false);
  };

  const items = Array.isArray(statement?.items) ? statement.items : [];
  const filtered = items.filter((item) => {
    if (filter === 'ALL') return true;
    if (filter === 'CREDIT') return item.type === 'CREDIT' || item.type === 'NOT_ELIGIBLE';
    return item.type.startsWith('WITHDRAWAL');
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={theme.background} />

      <View style={[styles.header, { paddingTop: STATUS_BAR_HEIGHT + 8, backgroundColor: theme.background, borderBottomColor: theme.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={26} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>స్టేట్‌మెంట్</Text>
      </View>

      <View style={styles.filterRow}>
        {[
          { key: 'ALL', label: 'అన్నీ' },
          { key: 'CREDIT', label: 'ఆదాయం' },
          { key: 'WITHDRAWAL', label: 'విత్‌డ్రా' },
        ].map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filter === f.key ? theme.text : (isDarkMode ? '#1E1E1E' : '#F5F5F5'),
                borderColor: isDarkMode ? '#333' : '#E8EAED',
              },
            ]}>
            <Text style={{ color: filter === f.key ? theme.background : theme.textSecondary, fontFamily: fonts.medium, fontSize: 13 }}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />}>
        {statementLoading && items.length === 0 ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />
        ) : filtered.length === 0 ? (
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>ఇంకా ఎలాంటి లావాదేవీలు లేవు</Text>
        ) : (
          filtered.map((item) => {
            const title =
              item.news_id?.content?.te?.title ||
              item.news_id?.content?.en?.title ||
              null;

            return (
              <View
                key={item._id}
                style={[styles.txnCard, { backgroundColor: isDarkMode ? '#1E1E1E' : '#FFFFFF', borderColor: isDarkMode ? '#333' : '#F0F0F0' }]}>
                {item.type === 'CREDIT' ? (
                  <>
                    <View style={styles.txnRow}>
                      <Text style={[styles.txnTitle, { color: theme.text }]} numberOfLines={2}>
                        {title || 'వార్త ఆమోదించబడింది'}
                      </Text>
                      <Text style={[styles.txnAmount, { color: theme.success }]}>+{item.coins} Coins</Text>
                    </View>
                    <Text style={[styles.txnMeta, { color: theme.textSecondary }]}>
                      {formatDate(item.news_id?.published_at || item.createdAt)}
                    </Text>
                    <Text style={[styles.txnBalance, { color: theme.textSecondary }]}>బ్యాలెన్స్: {item.balance_after}</Text>
                  </>
                ) : item.type === 'NOT_ELIGIBLE' ? (
                  <>
                    <View style={styles.txnRow}>
                      <Text style={[styles.txnTitle, { color: theme.text }]} numberOfLines={2}>
                        {title || 'వార్త ఆమోదించబడింది'}
                      </Text>
                      <Text style={[styles.txnAmount, { color: theme.textSecondary }]}>0 Coins</Text>
                    </View>
                    <Text style={[styles.txnMeta, { color: theme.textSecondary }]}>
                      {formatDate(item.news_id?.published_at || item.createdAt)}
                    </Text>
                    <Text style={[styles.txnEligibility, { color: theme.error }]}>పేమెంట్ వర్తించదు</Text>
                    {item.news_id?.payment_reason && (
                      <Text style={[styles.txnReason, { color: theme.textSecondary }]}>కారణం: {item.news_id.payment_reason}</Text>
                    )}
                  </>
                ) : (
                  <>
                    <View style={styles.txnRow}>
                      <Text style={[styles.txnTitle, { color: theme.text }]}>
                        {item.type === 'WITHDRAWAL_LOCK' && 'విత్‌డ్రా రిక్వెస్ట్'}
                        {item.type === 'WITHDRAWAL_RELEASE' && 'విత్‌డ్రా తిరస్కరణ'}
                        {item.type === 'WITHDRAWAL_PAID' && 'విత్‌డ్రా చెల్లింపు'}
                      </Text>
                      <Text style={[styles.txnAmount, { color: item.type === 'WITHDRAWAL_LOCK' ? theme.error : theme.success }]}>
                        {item.type === 'WITHDRAWAL_LOCK' ? '-' : '+'}{item.coins} Coins
                      </Text>
                    </View>
                    <Text style={[styles.txnMeta, { color: theme.textSecondary }]}>{formatDate(item.createdAt)}</Text>
                    <View style={styles.txnRow}>
                      {item.withdrawal_id?.status && (
                        <StatusChip status={item.withdrawal_id.status} theme={theme} isDarkMode={isDarkMode} />
                      )}
                      <Text style={[styles.txnBalance, { color: theme.textSecondary }]}>బ్యాలెన్స్: {item.balance_after}</Text>
                    </View>
                    {item.type === 'WITHDRAWAL_PAID' && item.withdrawal_id?.utr && (
                      <Text style={[styles.txnReason, { color: theme.textSecondary }]}>UTR: {item.withdrawal_id.utr}</Text>
                    )}
                    {item.type === 'WITHDRAWAL_RELEASE' && item.withdrawal_id?.rejection_reason && (
                      <Text style={[styles.txnReason, { color: theme.error }]}>కారణం: {item.withdrawal_id.rejection_reason}</Text>
                    )}
                  </>
                )}
              </View>
            );
          })
        )}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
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
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  content: { flex: 1, paddingHorizontal: 16 },
  emptyText: { textAlign: 'center', marginTop: 40, fontSize: 13, fontFamily: fonts.regular },
  txnCard: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  txnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txnTitle: { fontSize: 14, fontFamily: fonts.bold, flex: 1, marginRight: 8 },
  txnAmount: { fontSize: 14, fontFamily: fonts.bold },
  txnMeta: { fontSize: 12, fontFamily: fonts.regular, marginTop: 4, marginBottom: 6 },
  txnBalance: { fontSize: 12, fontFamily: fonts.regular },
  txnEligibility: { fontSize: 12, fontFamily: fonts.medium, marginTop: 2 },
  txnReason: { fontSize: 12, fontFamily: fonts.regular, marginTop: 6, lineHeight: 17 },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusChipText: { fontSize: 11, fontFamily: fonts.bold },
});

export default StatementScreen;
