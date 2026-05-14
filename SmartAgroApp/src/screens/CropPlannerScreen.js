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
  Image,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';

import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { ThemeContext } from '../contexts/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import {cropAPI} from '../services/api';
import socketService from '../services/socket';
import AnimatedCard from '../components/AnimatedCard';
import AnimatedListItem from '../components/AnimatedListItem';
import FloatingActionButton from '../components/FloatingActionButton';
import ParticleBackground from '../components/ParticleBackground';
import {COLORS, FONTS, SPACING, RADIUS, SHADOWS} from '../utils/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const KNOWN_CROPS = ['Peanut', 'Wheat', 'Rice', 'Cotton', 'Tomato', 'Sugarcane'];
const STATUS_ICONS = {planned: '📋', growing: '🌱', harvested: '🌾', failed: '💀'};

const CropPlannerScreen = () => {
  const { theme } = React.useContext(ThemeContext);
  const styles = getStyles(theme);

  const STATUS_COLORS = {
    planned: theme.info,
    growing: theme.success,
    harvested: theme.secondaryDark,
    failed: theme.error,
  };

  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    cropName: '',
    plantingDate: new Date().toISOString().split('T')[0],
    variety: '',
    expectedYield: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadDay, setUploadDay] = useState(1);



  const headerOpacity = useSharedValue(0);
  const headerY = useSharedValue(-20);

  useEffect(() => {
    headerOpacity.value = withTiming(1, {duration: 600});
    headerY.value = withSpring(0, {damping: 18, stiffness: 150});
    
    const initData = async () => {
      try {
        const cached = await AsyncStorage.getItem('cached_crops');
        if (cached) setCrops(JSON.parse(cached));
      } catch (e) {}
      fetchCrops();
    };
    initData();

    // Real-time synchronization using WebSocket and MongoDB Change Streams
    socketService.subscribe('crops', () => {
      fetchCrops();
    });
    return () => socketService.unsubscribe('crops');
  }, []);

  const headerStyle = useAnimatedStyle(() => ({
    opacity: headerOpacity.value,
    transform: [{translateY: headerY.value}],
  }));

  const fetchCrops = async () => {
    try {
      const res = await cropAPI.getAll();
      if (res.success) {
        setCrops(res.data);
        await AsyncStorage.setItem('cached_crops', JSON.stringify(res.data));
        // Also update selected crop if modal is open to keep details fresh
        if (selectedCrop) {
          const fresh = res.data.find(c => c._id === selectedCrop._id);
          if (fresh) setSelectedCrop(fresh);
        }
      }
    } catch (error) {
      console.log('Offline mode: Using cached crops list');
      // If error (offline), we already have the cached data in 'crops' state from useEffect
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };


  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCrops();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!form.cropName.trim()) newErrors.cropName = 'Crop name is required';
    if (!form.plantingDate) newErrors.plantingDate = 'Planting date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreate = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const payload = {
        cropName: form.cropName.trim(),
        plantingDate: form.plantingDate,
        variety: form.variety.trim(),
        expectedYield: Number(form.expectedYield) || 0,
        notes: form.notes.trim(),
      };
      const res = await cropAPI.create(payload);
      if (res.success) {
        setCrops(prev => [res.data, ...prev]);
        setModalVisible(false);
        setForm({
          cropName: '',
          plantingDate: new Date().toISOString().split('T')[0],
          variety: '',
          expectedYield: '',
          notes: '',
        });
        setErrors({});
        Alert.alert('✅ Success', `${res.data.cropName} plan created with ${res.data.schedule?.length || 0} scheduled activities!`);
      }
    } catch (err) {
      Alert.alert('Error', err.message || 'Failed to create crop plan');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCrop = cropId => {
    Alert.alert('Delete Plan', 'Remove this crop plan?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await cropAPI.delete(cropId);
            setCrops(prev => prev.filter(c => c._id !== cropId));
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const handleToggleScheduleItem = async (crop, item) => {
    try {
      // Optimistic update for instant UI feedback
      const updatedSchedule = crop.schedule.map(s => 
        s._id === item._id ? { ...s, completed: !s.completed } : s
      );
      setSelectedCrop({ ...crop, schedule: updatedSchedule });

      await cropAPI.updateScheduleItem(crop._id, item._id, {
        completed: !item.completed,
        completedDate: !item.completed ? new Date().toISOString() : null,
      });
      fetchCrops();
    } catch (err) {
      fetchCrops(); // Revert on error
      Alert.alert('Error', err.message);
    }
  };

  useEffect(() => {
    if (selectedCrop) {
      setUploadDay(getDaysProgress(selectedCrop));
    }
  }, [selectedCrop]);

  const handleUploadPhoto = async (cropId) => {

    const options = {
      mediaType: 'photo',
      includeBase64: false,
      maxHeight: 1000,
      maxWidth: 1000,
      selectionLimit: 5, // Allow up to 5 photos
    };


    Alert.alert('Upload Crop Photo', 'Choose an option', [
      { text: 'Camera', onPress: () => pickImage(options, 'camera', cropId) },
      { text: 'Gallery', onPress: () => pickImage(options, 'library', cropId) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const pickImage = async (options, type, cropId) => {
    const result = type === 'camera' ? await launchCamera(options) : await launchImageLibrary(options);
    
    if (result.didCancel || !result.assets) return;

    setUploading(true);
    try {
      for (const photo of result.assets) {
        const formData = new FormData();
        formData.append('photo', {
          uri: photo.uri,
          type: photo.type,
          name: photo.fileName || `crop_day${uploadDay}_${Date.now()}.jpg`,
        });

        const res = await cropAPI.uploadPhoto(cropId, formData);
        if (res.success) {
          // Show individual result briefly or just a success toast
          console.log(`Uploaded ${photo.fileName} - Result: ${res.data.analysis.diseaseName}`);
        }
      }
      
      Alert.alert('✅ Batch Upload Complete', 'All selected photos have been uploaded and analyzed.');
      fetchCrops();
      
      // Update selected crop UI
      const updatedCrops = await cropAPI.getAll();
      if (updatedCrops.success) {
        const freshCrop = updatedCrops.data.find(c => c._id === cropId);
        if (freshCrop) setSelectedCrop(freshCrop);
      }
    } catch (err) {
      Alert.alert('Upload Failed', err.message);
    } finally {
      setUploading(false);
    }
  };



  const getDaysProgress = crop => {
    const start = new Date(crop.plantingDate);
    const now = new Date();
    const elapsed = Math.floor((now - start) / (1000 * 60 * 60 * 24));
    return Math.min(Math.max(elapsed, 0), crop.durationDays || 90);
  };

  const renderCropCard = ({item, index}) => {
    const progress = getDaysProgress(item);
    const progressPct = ((progress / (item.durationDays || 90)) * 100).toFixed(0);
    const completed = item.schedule?.filter(s => s.completed).length || 0;
    const total = item.schedule?.length || 0;

    return (
      <AnimatedListItem index={index}>
        <TouchableOpacity
          style={styles.cropCard}
          onPress={() => {setSelectedCrop(item); setDetailModal(true);}}
          activeOpacity={0.85}>

          <View style={styles.cropHeader}>
            <View style={styles.cropTitleRow}>
              <Text style={styles.cropName}>{item.cropName}</Text>
              {item.variety ? <Text style={styles.variety}> ({item.variety})</Text> : null}
            </View>
            <View style={[styles.statusBadge, {borderColor: STATUS_COLORS[item.status]}]}>
              <Text style={styles.statusText}>
                {STATUS_ICONS[item.status]} {item.status}
              </Text>
            </View>
          </View>

          <View style={styles.cropDates}>
            <Text style={styles.dateText}>🌱 Planted: {new Date(item.plantingDate).toLocaleDateString('en-IN')}</Text>
            <Text style={styles.dateText}>🌾 Harvest: {new Date(item.harvestDate).toLocaleDateString('en-IN')}</Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress: Day {progress} of {item.durationDays}</Text>
              <Text style={styles.progressPct}>{progressPct}%</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, {width: `${progressPct}%`}]} />
            </View>
          </View>

          <View style={styles.cropFooter}>
            <Text style={styles.taskCount}>📋 {completed}/{total} tasks done</Text>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDeleteCrop(item._id)}>
              <Text style={styles.deleteBtnText}>🗑️</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </AnimatedListItem>
    );
  };

  return (
    <ParticleBackground colors={theme.gradientColors}>
      <SafeAreaView style={{flex: 1}}>
        {/* Header */}
        <Animated.View style={[styles.header, headerStyle]}>
          <Text style={styles.headerTitle}>🌾 Crop Planner</Text>
          <Text style={styles.headerSub}>Auto-generated farming schedules</Text>
        </Animated.View>

        {/* Quick crop buttons */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.quickCrops}>
          {KNOWN_CROPS.map(crop => (
            <TouchableOpacity
              key={crop}
              style={styles.quickChip}
              onPress={() => {
                setForm(f => ({...f, cropName: crop}));
                setModalVisible(true);
              }}>
              <Text style={styles.quickChipText}>+ {crop}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator color={COLORS.primary} size="large" />
          <Text style={styles.loaderText}>Loading crop plans...</Text>
        </View>
      ) : crops.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🌱</Text>
          <Text style={styles.emptyTitle}>No Crop Plans Yet</Text>
          <Text style={styles.emptyText}>
            Tap a crop above or the + button to generate a full farming schedule
          </Text>
        </View>
      ) : (
        <FlatList
          data={crops}
          renderItem={renderCropCard}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      <FloatingActionButton onPress={() => setModalVisible(true)} />

      {/* Create Crop Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🌱 New Crop Plan</Text>
              <TouchableOpacity onPress={() => {setModalVisible(false); setErrors({});}}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalHint}>
                💡 A full day-by-day farming schedule will be auto-generated based on the crop name.
              </Text>

              <FormField
                label="Crop Name *"
                placeholder="e.g. Peanut, Wheat, Rice..."
                value={form.cropName}
                onChangeText={v => setForm({...form, cropName: v})}
                error={errors.cropName}
                theme={theme}
                styles={styles}
              />
              <FormField
                label="Planting Date *"
                placeholder="YYYY-MM-DD"
                value={form.plantingDate}
                onChangeText={v => setForm({...form, plantingDate: v})}
                error={errors.plantingDate}
                theme={theme}
                styles={styles}
              />
              <FormField
                label="Variety (optional)"
                placeholder="e.g. JL-24, GG-20"
                value={form.variety}
                onChangeText={v => setForm({...form, variety: v})}
                theme={theme}
                styles={styles}
              />
              <FormField
                label="Expected Yield (kg)"
                placeholder="e.g. 2000"
                value={form.expectedYield}
                onChangeText={v => setForm({...form, expectedYield: v})}
                keyboardType="numeric"
                theme={theme}
                styles={styles}
              />
              <FormField
                label="Notes"
                placeholder="Any additional notes..."
                value={form.notes}
                onChangeText={v => setForm({...form, notes: v})}
                multiline
                theme={theme}
                styles={styles}
              />

                <TouchableOpacity
                  style={[styles.saveButton, saving && {opacity: 0.6}]}
                  onPress={handleCreate}
                  disabled={saving}>
                  {saving ? (
                    <ActivityIndicator color={theme.textDark} />
                  ) : (
                    <Text style={styles.saveButtonText}>🚀 Generate Schedule</Text>
                  )}
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

      {/* Schedule Detail Modal */}
      <Modal
        visible={detailModal}
        animationType="slide"
        transparent
        onRequestClose={() => setDetailModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, {maxHeight: '92%'}]}>
            {selectedCrop && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>
                    📋 {selectedCrop.cropName} Schedule
                  </Text>
                  <TouchableOpacity onPress={() => setDetailModal(false)}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={selectedCrop.schedule || []}
                  keyExtractor={(item, i) => item._id || String(i)}
                  showsVerticalScrollIndicator={false}
                  renderItem={({item, index}) => (
                    <TouchableOpacity
                      style={[styles.scheduleItem, item.completed && styles.scheduleItemDone]}
                      onPress={() => handleToggleScheduleItem(selectedCrop, item)}>
                      <View style={styles.scheduleLeft}>
                        <View style={[styles.dayBadge, item.completed && styles.dayBadgeDone]}>
                          <Text style={styles.dayBadgeText}>D{item.day}</Text>
                        </View>
                        <View style={styles.scheduleInfo}>
                          <Text style={[styles.activityName, item.completed && styles.activityDone]}>
                            {item.activity}
                          </Text>
                          <Text style={styles.activityDesc} numberOfLines={2}>
                            {item.description}
                          </Text>
                        </View>
                      </View>
                      <Icon
                        name={item.completed ? 'checkbox-marked' : 'checkbox-blank-outline'}
                        size={28}
                        color={item.completed ? theme.success : theme.textMuted}
                        style={styles.checkmark}
                      />
                    </TouchableOpacity>
                  )}
                  ListHeaderComponent={() => (
                    <View style={styles.healthSection}>
                      <View style={styles.healthHeader}>
                        <View>
                          <Text style={styles.healthTitle}>🏥 Daily Health Monitoring</Text>
                          <View style={styles.daySelector}>
                            <TouchableOpacity onPress={() => setUploadDay(Math.max(1, uploadDay - 1))}>
                              <Icon name="minus-circle-outline" size={20} color={theme.primary} />
                            </TouchableOpacity>
                            <Text style={styles.dayText}>Day {uploadDay}</Text>
                            <TouchableOpacity onPress={() => setUploadDay(uploadDay + 1)}>
                              <Icon name="plus-circle-outline" size={20} color={theme.primary} />
                            </TouchableOpacity>
                          </View>
                        </View>
                        <TouchableOpacity 
                          style={[styles.uploadBtn, uploading && {opacity: 0.7}]} 
                          onPress={() => handleUploadPhoto(selectedCrop._id)}
                          disabled={uploading}>
                          {uploading ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <Text style={styles.uploadBtnText}>📸 Upload Photo</Text>
                          )}
                        </TouchableOpacity>
                      </View>


                      {selectedCrop.dailyPhotos && selectedCrop.dailyPhotos.length > 0 ? (
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoList}>
                          {selectedCrop.dailyPhotos.map((p, i) => (
                            <TouchableOpacity 
                              key={i} 
                              style={styles.photoCard}
                              onPress={() => {
                                Alert.alert(
                                  `Day ${p.analysis.day || 'X'} Analysis`,
                                  `Result: ${p.analysis.virusDetected ? `⚠️ ${p.analysis.diseaseName}` : '🌿 Healthy'}\n\nSuggestion: ${p.analysis.suggestion}`
                                );
                              }}>
                              <Image source={{uri: p.imageData}} style={styles.cropImage} />
                              <View style={[styles.analysisBadge, {backgroundColor: p.analysis.virusDetected ? theme.error : theme.success}]}>

                                <Text style={styles.analysisText}>{p.analysis.virusDetected ? '⚠️ Virus' : '🌿 Healthy'}</Text>
                              </View>
                              <Text style={styles.photoDate}>{new Date(p.date).toLocaleDateString()}</Text>
                            </TouchableOpacity>
                          ))}
                        </ScrollView>
                      ) : (

                        <Text style={styles.noPhotosText}>No photos uploaded yet. Upload a photo daily for AI health monitoring.</Text>
                      )}
                      
                      <View style={styles.divider} />
                      <Text style={styles.sectionTitle}>📅 Farming Activities</Text>
                    </View>
                  )}
                />
              </>
            )}

          </View>
        </View>
      </Modal>
      </SafeAreaView>
    </ParticleBackground>
  );
};

const FormField = ({label, error, multiline, theme, styles, ...props}) => (
  <View style={styles.fieldWrap}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[styles.fieldInput, multiline && {height: 80, textAlignVertical: 'top'}, error && styles.fieldInputError]}
      placeholderTextColor={theme?.textMuted}
      multiline={multiline}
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
  quickCrops: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
    backgroundColor: theme.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.cardBorder,
    maxHeight: 56,
  },
  quickChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(45,106,45,0.2)',
    borderWidth: 1,
    borderColor: theme.primaryLight,
    marginRight: SPACING.sm,
  },
  quickChipText: {fontSize: FONTS.sizes.sm, color: theme.primaryLight, fontWeight: '600'},
  list: {padding: SPACING.sm, paddingBottom: 100},
  cropCard: {
    backgroundColor: theme.glassBg || 'rgba(25, 45, 25, 0.65)',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: theme.glassBorder || 'rgba(150, 255, 150, 0.2)',
    shadowColor: COLORS.primaryLight,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  cropHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  cropTitleRow: {flexDirection: 'row', alignItems: 'baseline', flex: 1},
  cropName: {fontSize: FONTS.sizes.lg, fontWeight: 'bold', color: theme.text},
  variety: {fontSize: FONTS.sizes.sm, color: theme.textMuted},
  statusBadge: {
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  statusText: {fontSize: FONTS.sizes.xs, color: theme.text, textTransform: 'capitalize'},
  cropDates: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.sm},
  dateText: {fontSize: FONTS.sizes.xs, color: theme.textSecondary},
  progressContainer: {marginBottom: SPACING.sm},
  progressHeader: {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4},
  progressLabel: {fontSize: FONTS.sizes.xs, color: theme.textMuted},
  progressPct: {fontSize: FONTS.sizes.xs, color: theme.secondaryDark, fontWeight: 'bold'},
  progressTrack: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: theme.accent,
    borderRadius: RADIUS.full,
  },
  cropFooter: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
  taskCount: {fontSize: FONTS.sizes.sm, color: theme.textSecondary},
  deleteBtn: {padding: SPACING.xs},
  deleteBtnText: {fontSize: 18},
  loader: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  loaderText: {color: theme.textSecondary, marginTop: SPACING.md},
  emptyState: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl},
  emptyIcon: {fontSize: 64, marginBottom: SPACING.md},
  emptyTitle: {fontSize: FONTS.sizes.xl, fontWeight: 'bold', color: theme.text, marginBottom: SPACING.sm},
  emptyText: {fontSize: FONTS.sizes.sm, color: theme.textMuted, textAlign: 'center', lineHeight: 22},
  // Modal
  modalOverlay: {flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end'},
  modalContainer: {
    backgroundColor: theme.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '88%',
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
  modalHint: {
    fontSize: FONTS.sizes.sm,
    color: theme.accent,
    backgroundColor: 'rgba(39,174,96,0.1)',
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.accent,
  },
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
  // Schedule
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: SPACING.md,
    backgroundColor: theme.surfaceLight,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  scheduleItemDone: {
    backgroundColor: 'rgba(39,174,96,0.08)',
    borderColor: 'rgba(39,174,96,0.3)',
  },
  scheduleLeft: {flexDirection: 'row', alignItems: 'flex-start', flex: 1},
  dayBadge: {
    backgroundColor: theme.primary,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    marginRight: SPACING.sm,
    minWidth: 38,
    alignItems: 'center',
  },
  dayBadgeDone: {backgroundColor: theme.accent},
  dayBadgeText: {fontSize: FONTS.sizes.xs, color: '#ffffff', fontWeight: 'bold'},
  scheduleInfo: {flex: 1},
  activityName: {fontSize: FONTS.sizes.sm, fontWeight: '600', color: theme.text},
  activityDone: {color: theme.textMuted, textDecorationLine: 'line-through'},
  activityDesc: {fontSize: FONTS.sizes.xs, color: theme.textMuted, marginTop: 2, lineHeight: 16},
  checkmark: {fontSize: 20, marginLeft: SPACING.sm},
  // Health Section Styles
  healthSection: {
    marginBottom: SPACING.lg,
    padding: SPACING.xs,
  },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  daySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  dayText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.primary,
    marginHorizontal: 10,
  },
  healthTitle: {

    fontSize: FONTS.sizes.base,
    fontWeight: 'bold',
    color: theme.text,
  },
  uploadBtn: {
    backgroundColor: theme.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.md,
  },
  uploadBtnText: {
    color: '#fff',
    fontSize: FONTS.sizes.xs,
    fontWeight: 'bold',
  },
  photoList: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
  },
  photoCard: {
    width: 120,
    marginRight: SPACING.md,
    backgroundColor: theme.surfaceLight,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.cardBorder,
  },
  cropImage: {
    width: 120,
    height: 90,
  },
  analysisBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  analysisText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  photoDate: {
    fontSize: 10,
    color: theme.textMuted,
    padding: 4,
    textAlign: 'center',
  },
  noPhotosText: {
    fontSize: FONTS.sizes.xs,
    color: theme.textMuted,
    fontStyle: 'italic',
    marginBottom: SPACING.md,
  },
  divider: {
    height: 1,
    backgroundColor: theme.cardBorder,
    marginVertical: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.base,
    fontWeight: 'bold',
    color: theme.text,
    marginBottom: SPACING.sm,
  },
});


export default CropPlannerScreen;
