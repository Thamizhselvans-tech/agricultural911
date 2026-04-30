import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { ThemeContext } from '../contexts/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {expenseAPI} from '../services/api';
import socketService from '../services/socket';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedListItem from '../components/AnimatedListItem';
import FloatingActionButton from '../components/FloatingActionButton';
import ParticleBackground from '../components/ParticleBackground';
import {COLORS, FONTS, SPACING, RADIUS, SHADOWS} from '../utils/theme';

const CATEGORIES = [
  {key: 'seeds', label: 'Seeds', icon: '🌱'},
  {key: 'fertilizer', label: 'Fertilizer', icon: '🧪'},
  {key: 'pesticide', label: 'Pesticide', icon: '🪲'},
  {key: 'irrigation', label: 'Irrigation', icon: '💧'},
  {key: 'machinery', label: 'Machinery', icon: '🚜'},
  {key: 'labor', label: 'Labor', icon: '👷'},
  {key: 'transport', label: 'Transport', icon: '🚛'},
  {key: 'storage', label: 'Storage', icon: '🏪'},
  {key: 'other', label: 'Other', icon: '📦'},
];

const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.key, c]));
const PAYMENT_MODES = ['cash', 'upi', 'bank', 'credit'];

const INIT_FORM = {
  category: 'seeds',
  description: '',
  amount: '',
  date: new Date().toISOString().split('T')[0],
  paymentMode: 'cash',
  isIncome: false,
  revenue: '',
  notes: '',
};

const ExpensesScreen = () => {
  const { theme } = React.useContext(ThemeContext);
  const styles = getStyles(theme);

  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(INIT_FORM);
  const [errors, setErrors] = useState({});
  const [activeFilter, setActiveFilter] = useState('all'); // all | expense | income

  const headerOpacity = useSharedValue(0);
  const headerY = useSharedValue(-20);

  // Summary card animations
  const cardScale = useSharedValue(0.9);

  useEffect(() => {
    headerOpacity.value = withTiming(1, {duration: 600});
    headerY.value = withSpring(0, {damping: 18, stiffness: 150});
    cardScale.value = withSpring(1, {damping: 15, stiffness: 200});
    
    const initData = async () => {
      try {
        const cached = await AsyncStorage.getItem('cached_expenses');
        if (cached) setExpenses(JSON.parse(cached));
      } catch (e) {}
      fetchData();
    };
    initData();

    // Real-time synchronization using WebSocket and MongoDB Change Streams
    socketService.subscribe('expenses', () => {
      fetchData();
    });
    return () => socketService.unsubscribe('expenses');
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{translateY: headerY.value}],
  }));

  const summaryStyle = useAnimatedStyle(() => ({
    transform: [{scale: cardScale.value}],
  }));

  const fetchData = async () => {
    try {
      const [expRes, sumRes] = await Promise.all([
        expenseAPI.getAll(),
        expenseAPI.getSummary(),
      ]);
      if (expRes.success) {
        setExpenses(expRes.data || []);
        await AsyncStorage.setItem('cached_expenses', JSON.stringify(expRes.data || []));
      }
      if (sumRes.success) setSummary(sumRes.data);
    } catch (err) {
      // Suppress alert for background polling
      console.log('Expenses background fetch error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData();
  }, []);

  const validateForm = () => {
    const e = {};
    if (!form.amount || isNaN(Number(form.amount))) e.amount = 'Valid amount required';
    if (!form.category) e.category = 'Select a category';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const payload = {
        category: form.category,
        description: form.description.trim(),
        amount: Number(form.amount),
        date: form.date,
        paymentMode: form.paymentMode,
        isIncome: form.isIncome,
        revenue: Number(form.revenue) || 0,
        notes: form.notes.trim(),
      };
      const res = await expenseAPI.create(payload);
      if (res.success) {
        setExpenses(prev => [res.data, ...prev]);
        setModalVisible(false);
        setForm(INIT_FORM);
        setErrors({});
        fetchData();
        Alert.alert('✅ Added', `${form.isIncome ? 'Income' : 'Expense'} of ₹${form.amount} recorded.`);
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = id => {
    Alert.alert('Delete', 'Remove this transaction?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await expenseAPI.delete(id);
            setExpenses(prev => prev.filter(e => e._id !== id));
            fetchData();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const filteredExpenses = expenses.filter(e => {
    if (activeFilter === 'expense') return !e.isIncome;
    if (activeFilter === 'income') return e.isIncome;
    return true;
  });

  const renderExpense = ({item, index}) => {
    const cat = CAT_MAP[item.category] || {icon: '📦', label: item.category};
    return (
      <AnimatedListItem index={index}>
        <View style={styles.expenseRow}>
          <View style={[styles.catIcon, {backgroundColor: item.isIncome ? 'rgba(39,174,96,0.15)' : 'rgba(231,76,60,0.12)'}]}>
            <Text style={styles.catIconText}>{cat.icon}</Text>
          </View>
          <View style={styles.expenseInfo}>
            <Text style={styles.expenseCategory}>{cat.label}</Text>
            {item.description ? (
              <Text style={styles.expenseDesc} numberOfLines={1}>{item.description}</Text>
            ) : null}
            <Text style={styles.expenseDate}>{new Date(item.date).toLocaleDateString('en-IN')} · {item.paymentMode}</Text>
          </View>
          <View style={styles.expenseRight}>
            <Text style={[styles.expenseAmount, {color: item.isIncome ? theme.success : theme.error}]}>
              {item.isIncome ? '+' : '-'}₹{item.amount.toLocaleString()}
            </Text>
            <TouchableOpacity onPress={() => handleDelete(item._id)} style={styles.deleteExpenseBtn}>
              <Text style={{fontSize: 14, color: theme.textMuted}}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </View>
      </AnimatedListItem>
    );
  };

  const profitColor =
    summary?.profit >= 0 ? theme.success : theme.error;

  return (
    <ParticleBackground colors={theme.gradientColors}>
      <SafeAreaView style={{flex: 1}}>
        {/* Header */}
        <Animated.View style={[styles.header, headerStyle]}>
          <Text style={styles.headerTitle}>💰 Finance</Text>
          <Text style={styles.headerSub}>Track expenses & profits</Text>
        </Animated.View>

        <ScrollView
          style={{flex: 1}}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} />
          }>

        {/* Summary Cards */}
        {summary && (
          <Animated.View style={[styles.summaryBlock, summaryStyle]}>
            <View style={styles.summaryRow}>
              <SummaryTile
                label="Total Expense"
                value={`₹${(summary.totalExpense || 0).toLocaleString()}`}
                icon="📉"
                color={theme.error}
                index={0}
                styles={styles}
              />
              <SummaryTile
                label="Total Income"
                value={`₹${(summary.totalIncome || 0).toLocaleString()}`}
                icon="📈"
                color={theme.success}
                index={1}
                styles={styles}
              />
            </View>
            <AnimatedCard index={2} style={styles.profitCard}>
              <View style={styles.profitRow}>
                <View>
                  <Text style={styles.profitLabel}>Net Profit / Loss</Text>
                  <Text style={[styles.profitValue, {color: profitColor}]}>
                    {summary.profit >= 0 ? '+' : ''}₹{(summary.profit || 0).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.profitRight}>
                  <Text style={styles.marginLabel}>Profit Margin</Text>
                  <Text style={[styles.marginValue, {color: profitColor}]}>
                    {summary.profitMargin}%
                  </Text>
                </View>
                <Text style={styles.profitEmoji}>
                  {summary.profit >= 0 ? '🤑' : '😟'}
                </Text>
              </View>
            </AnimatedCard>

            {/* Category Breakdown */}
            {summary.categoryBreakdown && Object.keys(summary.categoryBreakdown).length > 0 && (
              <AnimatedCard index={3} style={styles.breakdownCard}>
                <Text style={styles.breakdownTitle}>📊 Expense Breakdown</Text>
                {Object.entries(summary.categoryBreakdown).map(([cat, amt]) => {
                  const catInfo = CAT_MAP[cat] || {icon: '📦', label: cat};
                  const pct = summary.totalExpense > 0
                    ? ((amt / summary.totalExpense) * 100).toFixed(0)
                    : 0;
                  return (
                    <View key={cat} style={styles.breakdownRow}>
                      <Text style={styles.breakdownIcon}>{catInfo.icon}</Text>
                      <Text style={styles.breakdownLabel}>{catInfo.label}</Text>
                      <View style={styles.breakdownBarTrack}>
                        <View style={[styles.breakdownBarFill, {width: `${pct}%`}]} />
                      </View>
                      <Text style={styles.breakdownAmt}>₹{amt.toLocaleString()}</Text>
                    </View>
                  );
                })}
              </AnimatedCard>
            )}
          </Animated.View>
        )}

        {/* Filter Tabs */}
        <View style={styles.filterRow}>
          {['all', 'expense', 'income'].map(f => (
            <TouchableOpacity
              key={f}
              style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
              onPress={() => setActiveFilter(f)}>
              <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
                {f === 'all' ? '📋 All' : f === 'expense' ? '📉 Expenses' : '📈 Income'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <View style={styles.loader}>
            <ActivityIndicator color={theme.primary} size="large" />
          </View>
        ) : filteredExpenses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💰</Text>
            <Text style={styles.emptyTitle}>No Transactions Yet</Text>
            <Text style={styles.emptyText}>Tap + to record your first expense or income</Text>
          </View>
        ) : (
          <View style={styles.transactionsList}>
            {filteredExpenses.map((item, index) => renderExpense({item, index}))}
          </View>
        )}

        <View style={{height: 100}} />
      </ScrollView>

      <FloatingActionButton onPress={() => setModalVisible(true)} />

      {/* Add Expense Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {form.isIncome ? '📈 Add Income' : '📉 Add Expense'}
              </Text>
              <TouchableOpacity onPress={() => {setModalVisible(false); setErrors({});}}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Income / Expense toggle */}
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[styles.typeBtn, !form.isIncome && styles.typeBtnActiveExpense]}
                  onPress={() => setForm({...form, isIncome: false})}>
                  <Text style={styles.typeBtnText}>📉 Expense</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeBtn, form.isIncome && styles.typeBtnActiveIncome]}
                  onPress={() => setForm({...form, isIncome: true})}>
                  <Text style={styles.typeBtnText}>📈 Income</Text>
                </TouchableOpacity>
              </View>

              {/* Category picker */}
              <Text style={styles.fieldLabel}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity
                    key={cat.key}
                    style={[styles.catChip, form.category === cat.key && styles.catChipActive]}
                    onPress={() => setForm({...form, category: cat.key})}>
                    <Text style={styles.catChipIcon}>{cat.icon}</Text>
                    <Text style={[styles.catChipText, form.category === cat.key && styles.catChipTextActive]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              {errors.category ? <Text style={styles.fieldError}>{errors.category}</Text> : null}

              <MField
                label="Amount (₹) *"
                placeholder="e.g. 2500"
                value={form.amount}
                onChangeText={v => setForm({...form, amount: v})}
                keyboardType="numeric"
                error={errors.amount}
              />
              <MField
                label="Description"
                placeholder="e.g. DAP fertilizer 2 bags"
                value={form.description}
                onChangeText={v => setForm({...form, description: v})}
              />
              <MField
                label="Date"
                placeholder="YYYY-MM-DD"
                value={form.date}
                onChangeText={v => setForm({...form, date: v})}
              />

              {/* Payment Mode */}
              <Text style={styles.fieldLabel}>Payment Mode</Text>
              <View style={styles.paymentRow}>
                {PAYMENT_MODES.map(mode => (
                  <TouchableOpacity
                    key={mode}
                    style={[styles.payChip, form.paymentMode === mode && styles.payChipActive]}
                    onPress={() => setForm({...form, paymentMode: mode})}>
                    <Text style={[styles.payChipText, form.paymentMode === mode && styles.payChipTextActive]}>
                      {mode.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {form.isIncome && (
                <MField
                  label="Revenue / Crop Income (₹)"
                  placeholder="e.g. 50000"
                  value={form.revenue}
                  onChangeText={v => setForm({...form, revenue: v})}
                  keyboardType="numeric"
                />
              )}

              <MField
                label="Notes"
                placeholder="Additional notes..."
                value={form.notes}
                onChangeText={v => setForm({...form, notes: v})}
                multiline
              />

                <TouchableOpacity
                  style={[styles.saveButton, saving && {opacity: 0.6}]}
                  onPress={handleSave}
                  disabled={saving}>
                  {saving ? (
                    <ActivityIndicator color={theme.textDark} />
                  ) : (
                    <Text style={styles.saveButtonText}>
                      ✅ Save {form.isIncome ? 'Income' : 'Expense'}
                    </Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </ParticleBackground>
  );
};

const SummaryTile = ({label, value, icon, color, index, styles}) => (
  <AnimatedCard index={index} style={styles.summaryTile}>
    <Text style={styles.tileIcon}>{icon}</Text>
    <Text style={[styles.tileValue, {color}]}>{value}</Text>
    <Text style={styles.tileLabel}>{label}</Text>
  </AnimatedCard>
);

const MField = ({label, error, multiline, ...props}) => {
  const {theme} = React.useContext(ThemeContext);
  const styles = getStyles(theme);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[
          styles.fieldInput,
          multiline && {height: 70, textAlignVertical: 'top'},
          error && styles.fieldInputError,
        ]}
        placeholderTextColor={theme.textMuted}
        multiline={multiline}
        {...props}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
};

const getStyles = (theme) => StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.background},
  header: {
    padding: SPACING.base,
    paddingBottom: SPACING.sm,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.cardBorder,
  },
  headerTitle: {fontSize: FONTS.sizes.xxl, fontWeight: 'bold', color: theme.text},
  headerSub: {fontSize: FONTS.sizes.sm, color: theme.textSecondary, marginTop: 2},
  summaryBlock: {padding: SPACING.sm},
  summaryRow: {flexDirection: 'row', gap: SPACING.sm},
  summaryTile: {flex: 1, alignItems: 'center', margin: 0, marginVertical: 0},
  tileIcon: {fontSize: 26},
  tileValue: {fontSize: FONTS.sizes.lg, fontWeight: 'bold', marginTop: 4},
  tileLabel: {fontSize: FONTS.sizes.xs, color: theme.textMuted, textAlign: 'center', marginTop: 2},
  profitCard: {backgroundColor: theme.surfaceLight, borderColor: theme.cardBorder},
  profitRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  profitLabel: {fontSize: FONTS.sizes.sm, color: theme.textMuted},
  profitValue: {fontSize: FONTS.sizes.xxl, fontWeight: 'bold', marginTop: 4},
  profitRight: {alignItems: 'flex-end'},
  marginLabel: {fontSize: FONTS.sizes.xs, color: theme.textMuted},
  marginValue: {fontSize: FONTS.sizes.xl, fontWeight: 'bold'},
  profitEmoji: {fontSize: 40},
  breakdownCard: {},
  breakdownTitle: {fontSize: FONTS.sizes.base, fontWeight: 'bold', color: theme.text, marginBottom: SPACING.sm},
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    gap: SPACING.xs,
  },
  breakdownIcon: {fontSize: 16, width: 22},
  breakdownLabel: {fontSize: FONTS.sizes.xs, color: theme.textSecondary, width: 80},
  breakdownBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  breakdownBarFill: {
    height: 6,
    backgroundColor: theme.error,
    borderRadius: RADIUS.full,
  },
  breakdownAmt: {fontSize: FONTS.sizes.xs, color: theme.textMuted, width: 72, textAlign: 'right'},
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: SPACING.sm,
    marginBottom: SPACING.sm,
    backgroundColor: theme.surface,
    borderRadius: RADIUS.md,
    padding: 4,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: SPACING.xs,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  filterTabActive: {backgroundColor: theme.primary},
  filterText: {fontSize: FONTS.sizes.xs, color: theme.textMuted},
  filterTextActive: {color: theme.text, fontWeight: '600'},
  transactionsList: {paddingHorizontal: SPACING.sm},
  expenseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  catIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  catIconText: {fontSize: 22},
  expenseInfo: {flex: 1},
  expenseCategory: {fontSize: FONTS.sizes.sm, fontWeight: '600', color: theme.text, textTransform: 'capitalize'},
  expenseDesc: {fontSize: FONTS.sizes.xs, color: theme.textMuted, marginTop: 1},
  expenseDate: {fontSize: FONTS.sizes.xs, color: theme.textMuted, marginTop: 2, textTransform: 'capitalize'},
  expenseRight: {alignItems: 'flex-end', gap: SPACING.xs},
  expenseAmount: {fontSize: FONTS.sizes.base, fontWeight: 'bold'},
  deleteExpenseBtn: {padding: 4},
  loader: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xxxl},
  emptyState: {alignItems: 'center', justifyContent: 'center', padding: SPACING.xxxl},
  emptyIcon: {fontSize: 64, marginBottom: SPACING.md},
  emptyTitle: {fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: theme.text, marginBottom: SPACING.sm},
  emptyText: {fontSize: FONTS.sizes.sm, color: theme.textMuted, textAlign: 'center'},
  // Modal
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end'},
  modalContainer: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: theme.text},
  closeBtn: {fontSize: FONTS.sizes.xl, color: theme.textMuted, padding: SPACING.xs},
  typeToggle: {flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md},
  typeBtn: {
    flex: 1,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    backgroundColor: theme.surfaceLight,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  typeBtnActiveExpense: {backgroundColor: 'rgba(231,76,60,0.2)', borderColor: theme.error},
  typeBtnActiveIncome: {backgroundColor: 'rgba(39,174,96,0.2)', borderColor: theme.success},
  typeBtnText: {fontSize: FONTS.sizes.sm, color: theme.text, fontWeight: '600'},
  catScroll: {marginBottom: SPACING.sm},
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    marginRight: SPACING.sm,
    backgroundColor: theme.surfaceLight,
  },
  catChipActive: {backgroundColor: theme.primary, borderColor: theme.primaryLight},
  catChipIcon: {fontSize: 16},
  catChipText: {fontSize: FONTS.sizes.sm, color: theme.textSecondary},
  catChipTextActive: {color: theme.text, fontWeight: '600'},
  paymentRow: {flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.md},
  payChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    backgroundColor: theme.surfaceLight,
  },
  payChipActive: {backgroundColor: theme.secondaryDark, borderColor: theme.secondaryDark},
  payChipText: {fontSize: FONTS.sizes.xs, color: theme.textSecondary},
  payChipTextActive: {color: theme.text, fontWeight: '600'},
  fieldWrap: {marginBottom: SPACING.md},
  fieldLabel: {fontSize: FONTS.sizes.sm, color: theme.textSecondary, marginBottom: SPACING.xs, fontWeight: '600'},
  fieldInput: {
    backgroundColor: theme.surfaceLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: theme.text,
    fontSize: FONTS.sizes.base,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  fieldInputError: {borderColor: theme.error},
  fieldError: {color: theme.error, fontSize: FONTS.sizes.xs, marginTop: 4},
  saveButton: {
    backgroundColor: theme.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  saveButtonText: {color: '#ffffff', fontWeight: 'bold', fontSize: FONTS.sizes.base},
});

export default ExpensesScreen;
