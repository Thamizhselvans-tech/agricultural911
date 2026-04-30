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
import {workerAPI} from '../services/api';
import socketService from '../services/socket';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedListItem from '../components/AnimatedListItem';
import FloatingActionButton from '../components/FloatingActionButton';
import ParticleBackground from '../components/ParticleBackground';
import {COLORS, FONTS, SPACING, RADIUS, SHADOWS} from '../utils/theme';

const INITIAL_FORM = {name: '', phone: '', dailySalary: '', role: 'Field Worker'};
const ROLES = ['Field Worker', 'Supervisor', 'Machine Operator', 'Irrigation Worker', 'Harvester'];

const WorkersScreen = () => {
  const { theme } = React.useContext(ThemeContext);
  const styles = getStyles(theme);

  const [workers, setWorkers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [attendanceModal, setAttendanceModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  // Header animation
  const headerScale = useSharedValue(0.9);
  const headerOpacity = useSharedValue(0);

  useEffect(() => {
    headerScale.value = withSpring(1, {damping: 18, stiffness: 200});
    headerOpacity.value = withTiming(1, {duration: 500});
    
    const initData = async () => {
      try {
        const cached = await AsyncStorage.getItem('cached_workers');
        if (cached) setWorkers(JSON.parse(cached));
      } catch (e) {}
      fetchData();
    };
    initData();

    // Real-time synchronization using WebSocket and MongoDB Change Streams
    socketService.subscribe('workers', () => {
      fetchData();
    });
    return () => socketService.unsubscribe('workers');
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{scale: headerScale.value}],
  }));

  const fetchData = async () => {
    try {
      const [workersRes, summaryRes] = await Promise.all([
        workerAPI.getAll(),
        workerAPI.getSummary(),
      ]);
      if (workersRes.success) {
        setWorkers(workersRes.data || []);
        await AsyncStorage.setItem('cached_workers', JSON.stringify(workersRes.data || []));
      }
      if (summaryRes.success) {
        setSummary(summaryRes.data);
        await AsyncStorage.setItem('cached_summary', JSON.stringify(summaryRes.data || {}));
      }
    } catch (err) {
      // Suppress alert for background polling
      console.log('Workers background fetch error:', err.message);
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
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone is required';
    if (!form.dailySalary || isNaN(Number(form.dailySalary)))
      newErrors.dailySalary = 'Valid salary required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        dailySalary: Number(form.dailySalary),
        role: form.role,
      };
      const res = await workerAPI.create(payload);
      if (res.success) {
        setWorkers(prev => [res.data, ...prev]);
        setModalVisible(false);
        setForm(INITIAL_FORM);
        setErrors({});
        Alert.alert('✅ Success', `${res.data.name} added successfully!`);
        fetchData();
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to add worker');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkAttendance = async (workerId, present) => {
    try {
      const worker = workers.find(w => w._id === workerId);
      const res = await workerAPI.markAttendance(workerId, {
        present,
        amountPaid: present ? worker?.dailySalary : 0,
        date: new Date().toISOString(),
      });
      if (res.success) {
        fetchData();
        setAttendanceModal(false);
        Alert.alert('✅', `Attendance marked as ${present ? 'Present' : 'Absent'}`);
      }
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  const handleDelete = workerId => {
    Alert.alert('Remove Worker', 'Are you sure you want to remove this worker?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await workerAPI.delete(workerId);
            setWorkers(prev => prev.filter(w => w._id !== workerId));
            fetchData();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const renderWorker = ({item, index}) => {
    const todayAttendance = item.attendance?.find(
      a => new Date(a.date).toDateString() === new Date().toDateString(),
    );
    const isPresent = todayAttendance?.present;
    const isAbsent = todayAttendance && !todayAttendance.present;

    return (
      <AnimatedListItem index={index}>
        <View style={styles.workerCard}>
          <View style={styles.workerLeft}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.workerInfo}>
              <Text style={styles.workerName}>{item.name}</Text>
              <Text style={styles.workerRole}>{item.role}</Text>
              <Text style={styles.workerPhone}>📞 {item.phone}</Text>
            </View>
          </View>
          <View style={styles.workerRight}>
            <Text style={styles.salary}>₹{item.dailySalary}/day</Text>
            <Text style={styles.totalEarned}>Total: ₹{item.totalEarned || 0}</Text>
            <View style={styles.attendanceBtns}>
              <TouchableOpacity
                style={[
                  styles.attendBtn,
                  isPresent ? styles.attendBtnActive : null,
                ]}
                onPress={() => handleMarkAttendance(item._id, true)}>
                <Text style={styles.attendBtnText}>✓</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.attendBtn,
                  styles.attendBtnAbsent,
                  isAbsent ? styles.attendBtnAbsentActive : null,
                ]}
                onPress={() => handleMarkAttendance(item._id, false)}>
                <Text style={styles.attendBtnText}>✗</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item._id)}>
                <Text style={styles.attendBtnText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </AnimatedListItem>
    );
  };

  return (
    <ParticleBackground colors={theme.gradientColors}>
      <SafeAreaView style={{flex: 1}}>
        {/* Header */}
        <Animated.View style={[styles.header, headerStyle]}>
          <Text style={styles.headerTitle}>👷 Workers</Text>
          <Text style={styles.headerSub}>Track attendance & salary</Text>
        </Animated.View>

        {/* Summary Cards */}
        {summary && (
          <View style={styles.summaryRow}>
            <SummaryCard label="Total Workers" value={summary.totalWorkers} icon="👥" color={theme.info} index={0} styles={styles} />
            <SummaryCard label="Present Today" value={summary.todayAttendance} icon="✅" color={theme.success} index={1} styles={styles} />
            <SummaryCard label="Absent Today" value={summary.absentToday} icon="❌" color={theme.error} index={2} styles={styles} />
          </View>
        )}

      {/* Worker List */}
      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={COLORS.primary} size="large" />
          <Text style={styles.loaderText}>Loading workers...</Text>
        </View>
      ) : workers.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>👷</Text>
          <Text style={styles.emptyTitle}>No Workers Yet</Text>
          <Text style={styles.emptyText}>Tap the + button to add your first worker</Text>
        </View>
      ) : (
        <FlatList
          data={workers}
          renderItem={renderWorker}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.primary]}
              tintColor={theme.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <FloatingActionButton onPress={() => setModalVisible(true)} />

      {/* Add Worker Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>➕ Add Worker</Text>
              <TouchableOpacity onPress={() => {setModalVisible(false); setErrors({});}}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <FormInput
                label="Full Name *"
                placeholder="e.g. Ramesh Kumar"
                value={form.name}
                onChangeText={v => setForm({...form, name: v})}
                error={errors.name}
                theme={theme}
                styles={styles}
              />
              <FormInput
                label="Phone Number *"
                placeholder="e.g. 9876543210"
                value={form.phone}
                onChangeText={v => setForm({...form, phone: v})}
                keyboardType="phone-pad"
                error={errors.phone}
                theme={theme}
                styles={styles}
              />
              <FormInput
                label="Daily Salary (₹) *"
                placeholder="e.g. 500"
                value={form.dailySalary}
                onChangeText={v => setForm({...form, dailySalary: v})}
                keyboardType="numeric"
                error={errors.dailySalary}
                theme={theme}
                styles={styles}
              />

              <Text style={styles.fieldLabel}>Role</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.roleScroll}>
                {ROLES.map(role => (
                  <TouchableOpacity
                    key={role}
                    style={[styles.roleChip, form.role === role && styles.roleChipActive]}
                    onPress={() => setForm({...form, role})}>
                    <Text style={[styles.roleChipText, form.role === role && styles.roleChipTextActive]}>
                      {role}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={handleSave}
                disabled={saving}>
                {saving ? (
                  <ActivityIndicator color={theme.textDark} size="small" />
                ) : (
                  <Text style={styles.saveButtonText}>✅ Add Worker</Text>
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

const SummaryCard = ({label, value, icon, color, index, styles}) => (
  <AnimatedCard index={index} style={styles.summaryCard}>
    <Text style={styles.summaryIcon}>{icon}</Text>
    <Text style={[styles.summaryValue, {color}]}>{value ?? '—'}</Text>
    <Text style={styles.summaryLabel}>{label}</Text>
  </AnimatedCard>
);

const FormInput = ({label, error, styles, theme, ...props}) => (
  <View style={styles.fieldContainer}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[styles.fieldInput, error && styles.fieldInputError]}
      placeholderTextColor={theme?.textMuted}
      {...props}
    />
    {error ? <Text style={styles.fieldError}>{error}</Text> : null}
  </View>
);

const getStyles = (theme) => StyleSheet.create({
  container: {flex: 1, backgroundColor: theme.background},
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: 'transparent',
  },
  headerTitle: {fontSize: 32, fontWeight: '900', color: theme.text, letterSpacing: 0.5},
  headerSub: {fontSize: FONTS.sizes.sm, color: theme.textSecondary, marginTop: 4, fontWeight: '600'},
  summaryRow: {
    flexDirection: 'row',
    padding: SPACING.sm,
    gap: SPACING.sm,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.sm,
    margin: 0,
    marginVertical: 0,
  },
  summaryIcon: {fontSize: 22},
  summaryValue: {fontSize: FONTS.sizes.xxl, fontWeight: 'bold', marginTop: 2},
  summaryLabel: {fontSize: FONTS.sizes.xs, color: theme.textMuted, textAlign: 'center', marginTop: 2},
  list: {padding: SPACING.sm, paddingBottom: 100},
  workerCard: {
    backgroundColor: theme.glassBg || 'rgba(25, 45, 25, 0.65)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: theme.glassBorder || 'rgba(150, 255, 150, 0.2)',
    shadowColor: COLORS.primaryLight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  workerLeft: {flexDirection: 'row', alignItems: 'flex-start', flex: 1},
  avatar: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.full,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  avatarText: {fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: '#ffffff'},
  workerInfo: {flex: 1},
  workerName: {fontSize: FONTS.sizes.base, fontWeight: 'bold', color: theme.text},
  workerRole: {fontSize: FONTS.sizes.xs, color: theme.accent, marginTop: 2},
  workerPhone: {fontSize: FONTS.sizes.xs, color: theme.textMuted, marginTop: 2},
  workerRight: {alignItems: 'flex-end'},
  salary: {fontSize: FONTS.sizes.sm, fontWeight: 'bold', color: theme.secondaryDark},
  totalEarned: {fontSize: FONTS.sizes.xs, color: theme.textMuted, marginTop: 2},
  attendanceBtns: {flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.sm},
  attendBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(39,174,96,0.15)',
    borderWidth: 1,
    borderColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attendBtnActive: {backgroundColor: theme.accent},
  attendBtnAbsent: {
    backgroundColor: 'rgba(231,76,60,0.15)',
    borderColor: theme.error,
  },
  attendBtnAbsentActive: {backgroundColor: theme.error},
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    backgroundColor: 'rgba(231,76,60,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(231,76,60,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attendBtnText: {fontSize: 14},
  loader: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  loaderText: {color: theme.textSecondary, marginTop: SPACING.md},
  emptyState: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl},
  emptyIcon: {fontSize: 64, marginBottom: SPACING.md},
  emptyTitle: {fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: theme.text, marginBottom: SPACING.sm},
  emptyText: {fontSize: FONTS.sizes.sm, color: theme.textMuted, textAlign: 'center'},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '85%',
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: theme.text},
  closeBtn: {fontSize: FONTS.sizes.xl, color: theme.textMuted, padding: SPACING.xs},
  fieldContainer: {marginBottom: SPACING.md},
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
  roleScroll: {marginBottom: SPACING.md},
  roleChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: theme.cardBorder,
    marginRight: SPACING.sm,
    backgroundColor: theme.surfaceLight,
  },
  roleChipActive: {backgroundColor: theme.primary, borderColor: theme.primaryLight},
  roleChipText: {fontSize: FONTS.sizes.sm, color: theme.textSecondary},
  roleChipTextActive: {color: theme.text, fontWeight: '600'},
  saveButton: {
    backgroundColor: theme.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  saveButtonDisabled: {opacity: 0.6},
  saveButtonText: {color: '#ffffff', fontWeight: 'bold', fontSize: FONTS.sizes.base},
});

export default WorkersScreen;
