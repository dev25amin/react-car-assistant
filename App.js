import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Image,
  Animated,
  StatusBar,
  Dimensions,
  Modal,
  PermissionsAndroid,
  Platform,
  Linking,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import ApiService from './services';

const { width, height } = Dimensions.get('window');

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState('');
  const [showSplash, setShowSplash] = useState(true);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [splashScale] = useState(new Animated.Value(0.3));
  const [splashRotate] = useState(new Animated.Value(0));

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const [carBrand, setCarBrand] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carYear, setCarYear] = useState('');
  const [currentMileage, setCurrentMileage] = useState('');
  const [lastOilChange, setLastOilChange] = useState('');
  const [lastMaintenance, setLastMaintenance] = useState('');
  const [fuelLevel, setFuelLevel] = useState('');
  const [notes, setNotes] = useState('');

  const [problemDescription, setProblemDescription] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);

  const [analysisResult, setAnalysisResult] = useState('');
  const [diagnosisResult, setDiagnosisResult] = useState('');
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [allAnalyses, setAllAnalyses] = useState([]);
  const [statistics, setStatistics] = useState(null);

  const [showCarForm, setShowCarForm] = useState(false);
  const [showDiagnosisForm, setShowDiagnosisForm] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showFullResult, setShowFullResult] = useState(false);
  const [fullResultContent, setFullResultContent] = useState('');
  const [fullAnalysisData, setFullAnalysisData] = useState(null);
  const [loadingFullData, setLoadingFullData] = useState(false);
  const [cameraResult, setCameraResult] = useState('');
  const [currentView, setCurrentView] = useState('dashboard');
  const [userName, setUserName] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNavMenu, setShowNavMenu] = useState(false);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(splashScale, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(splashRotate, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
        setShowSplash(false);
      }, 800);
    });
  }, []);

  useEffect(() => {
    if (isLoggedIn && token) {
      ApiService.setToken(token);
      loadDashboard();
      loadUserProfile();

      if (!userName) {
        setTimeout(() => {
          loadUserProfile();
        }, 1000);
      }
    }
  }, [isLoggedIn, token, userName]);

  const loadDashboard = async () => {
    try {
      const response = await ApiService.getDashboard();
      if (response.success) {
        setRecentAnalyses(response.data.recent_analyses || []);
        setAllAnalyses(response.data.recent_analyses || []);
        setStatistics(response.data.statistics || null);
        if (response.data.car_info) {
          const car = response.data.car_info;
          setCarBrand(car.car_brand || '');
          setCarModel(car.car_model || '');
          setCarYear(car.car_year?.toString() || '');
          setCurrentMileage(car.current_mileage?.toString() || '');

          setLastOilChange(formatDate(car.last_oil_change) || '');
          setLastMaintenance(formatDate(car.last_maintenance) || '');

          setFuelLevel(car.fuel_level?.toString() || '');
          setNotes(car.notes || '');
        }
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  const loadUserProfile = async () => {
    try {
      const response = await ApiService.getUser();
      if (response.success) {
        setUserName(
          response.data.name ||
            response.data.username ||
            response.data.email ||
            '',
        );
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
      setUserName(email || '');
    }
  };

  const loadAllAnalyses = async () => {
    try {
      const response = await ApiService.getAnalysisHistory(1, 50);
      if (response.success) {
        setAllAnalyses(response.data.data || response.data.analyses || []);
      }
    } catch (error) {
      console.error('Error loading all analyses:', error);
    }
  };

  const formatDate = dateString => {
    if (!dateString) return 'غير محدد';

    try {
      if (
        typeof dateString === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(dateString)
      ) {
        return dateString;
      }

      let cleanDateString = dateString;

      if (typeof dateString === 'string') {
        cleanDateString = dateString.replace(/T.*$/, '');

        if (cleanDateString.includes('T')) {
          cleanDateString = cleanDateString.split('T')[0];
        }
      }

      const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
      if (dateRegex.test(cleanDateString)) {
        return cleanDateString;
      }

      const date = new Date(dateString);

      if (isNaN(date.getTime())) {
        return 'تاريخ غير صحيح';
      }
      const isValidDate = dateString => {
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        if (!regex.test(dateString)) return false;

        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
      };

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'تاريخ غير صحيح';
    }
  };

  const showCustomAlert = (type, title, message) => {
    Alert.alert(
      title,
      message,
      [{ text: 'حسناً', style: type === 'success' ? 'default' : 'cancel' }],
      { cancelable: true },
    );
  };

  const requestCameraPermission = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const cameraGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'أذونات الكاميرا',
          message: 'التطبيق يحتاج إلى الوصول للكاميرا لالتقاط الصور',
          buttonPositive: 'موافق',
          buttonNegative: 'رفض',
        },
      );

      const storageGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        {
          title: 'أذونات التخزين',
          message: 'التطبيق يحتاج إلى الوصول للتخزين لحفظ الصور',
          buttonPositive: 'موافق',
          buttonNegative: 'رفض',
        },
      );

      if (cameraGranted === PermissionsAndroid.RESULTS.GRANTED) {
        return true;
      } else {
        Alert.alert(
          'الأذونات مطلوبة',
          'يحتاج التطبيق إلى أذونات الكاميرا للعمل. هل تريد فتح الإعدادات؟',
          [
            { text: 'لاحقاً', style: 'cancel' },
            {
              text: 'فتح الإعدادات',
              onPress: () => Linking.openSettings(),
            },
          ],
        );
        return false;
      }
    } catch (err) {
      console.warn('خطأ في طلب الأذونات:', err);
      return false;
    }
  };

  const handleOpenCameraWithOptions = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      cameraType: 'back',
      saveToPhotos: false,
      includeBase64: false,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    launchCamera(options, async response => {
      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        let errorMessage = 'فشل فتح الكاميرا';
        switch (response.errorCode) {
          case 'camera_unavailable':
            errorMessage = 'الكاميرا غير متاحة على هذا الجهاز';
            break;
          case 'permission':
            errorMessage =
              'تم رفض أذونات الكاميرا. يرجى منح الأذونات من إعدادات التطبيق';
            break;
          default:
            errorMessage = response.errorMessage || errorMessage;
        }

        Alert.alert('خطأ في الكاميرا', errorMessage, [
          { text: 'إلغاء', style: 'cancel' },
          {
            text: 'فتح الإعدادات',
            onPress: () => Linking.openSettings(),
          },
        ]);
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const image = response.assets[0];
        await processCapturedImage(image);
      }
    });
  };

  const handleOpenCamera = async () => {
    if (Platform.OS === 'ios') {
      handleOpenCameraWithOptions();
      return;
    }

    const hasPermission = await requestCameraPermission();

    if (hasPermission) {
      handleOpenCameraWithOptions();
    }
  };

  const processCapturedImage = async image => {
    setLoading(true);
    try {
      const result = await ApiService.quickImageAnalysis(image);
      if (result.success) {
        const analysisText =
          result.data.analysis ||
          result.data.diagnosis ||
          'تم تحليل الصورة بنجاح';
        setCameraResult(analysisText);

        Alert.alert('نجاح', 'تم تحليل الصورة بنجاح', [
          {
            text: 'عرض النتيجة',
            onPress: () => {
              setFullResultContent(analysisText);
              setShowFullResult(true);
            },
          },
          { text: 'حسناً', style: 'cancel' },
        ]);

        loadDashboard();
      } else {
        showCustomAlert('error', 'خطأ', result.message || 'فشل تحليل الصورة');
      }
    } catch (error) {
      console.error('خطأ في التحليل:', error);
      showCustomAlert('error', 'خطأ', 'حدث خطأ في تحليل الصورة');
    }
    setLoading(false);
  };

  const handleAuth = async () => {
    if (!email || !password) {
      showCustomAlert('error', 'خطأ', 'الرجاء ملء جميع الحقول');
      return;
    }

    setLoading(true);
    try {
      let response;
      if (isRegister) {
        if (!name) {
          showCustomAlert('error', 'خطأ', 'الرجاء إدخال الاسم');
          setLoading(false);
          return;
        }
        response = await ApiService.register(name, email, password);
      } else {
        response = await ApiService.login(email, password);
      }

      if (response.success && response.token) {
        setToken(response.token);
        ApiService.setToken(response.token);
        setIsLoggedIn(true);

        if (isRegister) {
          setUserName(name);
        } else {
          setUserName(email.split('@')[0]);
          loadUserProfile();
        }

        showCustomAlert('success', 'نجاح', 'تم تسجيل الدخول بنجاح');
      } else {
        showCustomAlert('error', 'خطأ', response.message || 'فشلت العملية');
      }
    } catch (error) {
      showCustomAlert('error', 'خطأ', 'حدث خطأ في الاتصال');
    }
    setLoading(false);
  };

  const handleSaveCarInfo = async () => {
    setLoading(true);
    try {
      const carData = {
        car_brand: carBrand,
        car_model: carModel,
        car_year: carYear ? parseInt(carYear) : null,
        current_mileage: currentMileage ? parseInt(currentMileage) : null,
        last_oil_change: lastOilChange || null,
        last_maintenance: lastMaintenance || null,
        fuel_level: fuelLevel ? parseFloat(fuelLevel) : null,
        notes: notes || null,
      };

      const response = await ApiService.saveCarInfo(carData);
      if (response.success) {
        setAnalysisResult(response.data.analysis);
        showCustomAlert('success', 'نجاح', 'تم حفظ معلومات السيارة بنجاح');
        setShowCarForm(false);
        loadDashboard();
      } else {
        showCustomAlert(
          'error',
          'خطأ',
          response.message || 'فشل حفظ المعلومات',
        );
      }
    } catch (error) {
      showCustomAlert('error', 'خطأ', 'حدث خطأ في حفظ المعلومات');
    }
    setLoading(false);
  };

  const handleDiagnoseProblem = async () => {
    if (!problemDescription) {
      showCustomAlert('warning', 'تنبيه', 'الرجاء إدخال وصف المشكلة');
      return;
    }

    setLoading(true);
    try {
      const response = await ApiService.diagnoseProblem(
        problemDescription,
        selectedImages,
      );
      if (response.success) {
        setDiagnosisResult(response.data.diagnosis);
        showCustomAlert('success', 'نجاح', 'تم إرسال طلب التشخيص بنجاح');
        setProblemDescription('');
        setSelectedImages([]);
        setShowDiagnosisForm(false);
        loadDashboard();
      } else {
        showCustomAlert('error', 'خطأ', response.message || 'فشل التشخيص');
      }
    } catch (error) {
      showCustomAlert('error', 'خطأ', 'حدث خطأ في التشخيص');
    }
    setLoading(false);
  };

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        selectionLimit: 3,
        quality: 0.8,
      },
      response => {
        if (response.assets) {
          setSelectedImages(response.assets);
        }
      },
    );
  };

  const handleQuickImageAnalysis = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      },
      async response => {
        if (response.didCancel) {
          return;
        }

        if (response.errorCode) {
          showCustomAlert('error', 'خطأ', 'فشل اختيار الصورة');
          return;
        }

        if (response.assets && response.assets.length > 0) {
          const image = response.assets[0];
          setLoading(true);
          try {
            const result = await ApiService.quickImageAnalysis(image);
            if (result.success) {
              setCameraResult(
                result.data.analysis ||
                  result.data.diagnosis ||
                  'تم تحليل الصورة بنجاح',
              );
              showCustomAlert('success', 'نجاح', 'تم تحليل الصورة بنجاح');
              loadDashboard();
            } else {
              showCustomAlert(
                'error',
                'خطأ',
                result.message || 'فشل تحليل الصورة',
              );
            }
          } catch (error) {
            showCustomAlert('error', 'خطأ', 'حدث خطأ في تحليل الصورة');
          }
          setLoading(false);
        }
      },
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'خروج',
          style: 'destructive',
          onPress: async () => {
            try {
              await ApiService.logout();
            } catch (error) {
              console.error('Logout error:', error);
            }
            setIsLoggedIn(false);
            setToken('');
            setEmail('');
            setPassword('');
            setName('');
            setUserName('المستخدم');
            setShowUserMenu(false);
          },
        },
      ],
      { cancelable: true },
    );
  };

  const fetchFullAnalysisData = async analysisId => {
    setLoadingFullData(true);
    try {
      const response = await ApiService.getAnalysisDetails(analysisId);
      if (response.success) {
        return response.data;
      } else {
        showCustomAlert(
          'error',
          'خطأ',
          response.message || 'فشل تحميل البيانات',
        );
        return null;
      }
    } catch (error) {
      showCustomAlert('error', 'خطأ', 'حدث خطأ في تحميل البيانات');
      return null;
    } finally {
      setLoadingFullData(false);
    }
  };

  const handleViewDetails = async analysis => {
    setLoadingFullData(true);
    try {
      const fullData = await fetchFullAnalysisData(analysis.id);
      if (fullData) {
        setSelectedAnalysis(fullData);
        setShowDetailsModal(true);
      }
    } catch (error) {
      console.error('Error loading analysis details:', error);
    } finally {
      setLoadingFullData(false);
    }
  };

  const handleViewFullResult = async analysis => {
    setLoadingFullData(true);
    try {
      const fullData = await fetchFullAnalysisData(analysis.id);
      if (fullData) {
        setFullAnalysisData(fullData);
        setFullResultContent(fullData.analysis_result || 'لا توجد نتيجة متاحة');
        setShowFullResult(true);
      }
    } catch (error) {
      console.error('Error loading full result:', error);
    } finally {
      setLoadingFullData(false);
    }
  };

  const handleDeleteAnalysis = analysisId => {
    Alert.alert(
      'حذف التحليل',
      'هل أنت متأكد من حذف هذا التحليل؟ لا يمكن التراجع عن هذا الإجراء.',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await ApiService.deleteAnalysis(analysisId);
              if (response.success) {
                showCustomAlert('success', 'نجاح', 'تم حذف التحليل بنجاح');
                loadDashboard();
                if (currentView === 'history') {
                  loadAllAnalyses();
                }
              } else {
                showCustomAlert(
                  'error',
                  'خطأ',
                  response.message || 'فشل حذف التحليل',
                );
              }
            } catch (error) {
              showCustomAlert('error', 'خطأ', 'حدث خطأ في حذف التحليل');
            }
            setLoading(false);
          },
        },
      ],
      { cancelable: true },
    );
  };

  const navigateToDashboard = () => {
    setCurrentView('dashboard');
    setShowNavMenu(false);
  };

  const navigateToHistory = () => {
    setCurrentView('history');
    loadAllAnalyses();
    setShowNavMenu(false);
  };

  const spin = splashRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.navMenuContainer}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setShowNavMenu(!showNavMenu)}
        >
          <Text style={styles.menuIcon}>☰</Text>
        </TouchableOpacity>

        {showNavMenu && (
          <>
            <TouchableOpacity
              style={styles.overlay}
              activeOpacity={1}
              onPress={() => setShowNavMenu(false)}
            />
            <View style={styles.navDropdown}>
              <TouchableOpacity
                style={[
                  styles.navMenuItem,
                  currentView === 'dashboard' && styles.navMenuItemActive,
                ]}
                onPress={navigateToDashboard}
              >
                <Text style={styles.navMenuText}>الرئيسية</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.navMenuItem,
                  currentView === 'history' && styles.navMenuItemActive,
                ]}
                onPress={navigateToHistory}
              >
                <Text style={styles.navMenuText}>سجل التحليلات</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>

      <View style={styles.headerCenter}>
        <Text style={styles.headerTitle}>
          {currentView === 'dashboard' ? 'مساعد السيارة' : 'سجل التحليلات'}
        </Text>
      </View>

      <View style={styles.userMenuContainer}>
        <TouchableOpacity
          style={styles.userButton}
          onPress={() => setShowUserMenu(!showUserMenu)}
        >
          <Text style={styles.userIcon}>👤</Text>
          <Text style={styles.userName} numberOfLines={1}>
            {userName || email.split('@')[0]}
          </Text>
        </TouchableOpacity>

        {showUserMenu && (
          <>
            <TouchableOpacity
              style={styles.overlay}
              activeOpacity={1}
              onPress={() => setShowUserMenu(false)}
            />
            <View style={styles.userDropdown}>
              <TouchableOpacity
                style={styles.userMenuItem}
                onPress={handleLogout}
              >
                <Text style={styles.userMenuText}>تسجيل الخروج</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  );

  const renderDashboard = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {statistics && (
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCard1]}>
            <View style={styles.statGradient} />
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statNumber}>{statistics.total_analyses}</Text>
            <Text style={styles.statLabel}>إجمالي التحليلات</Text>
          </View>
          <View style={[styles.statCard, styles.statCard2]}>
            <View style={styles.statGradient} />
            <Text style={styles.statIcon}>🔍</Text>
            <Text style={styles.statNumber}>
              {statistics.condition_analyses}
            </Text>
            <Text style={styles.statLabel}>تحليل الحالة</Text>
          </View>
          <View style={[styles.statCard, styles.statCard3]}>
            <View style={styles.statGradient} />
            <Text style={styles.statIcon}>🔧</Text>
            <Text style={styles.statNumber}>
              {statistics.problem_diagnoses}
            </Text>
            <Text style={styles.statLabel}>تشخيص المشاكل</Text>
          </View>
        </View>
      )}

      <View style={styles.actionsContainer}>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionCard, styles.actionCard1]}
            onPress={() => setShowCarForm(!showCarForm)}
          >
            <View style={styles.actionGradient} />
            <Text style={styles.actionIcon}>🚙</Text>
            <Text style={styles.actionTitle}>معلومات السيارة</Text>
            <Text style={styles.actionSubtitle}>
              {showCarForm ? 'إخفاء' : 'إضافة'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, styles.actionCard2]}
            onPress={() => setShowDiagnosisForm(!showDiagnosisForm)}
          >
            <View style={styles.actionGradient} />
            <Text style={styles.actionIcon}>⚠️</Text>
            <Text style={styles.actionTitle}>تشخيص مشكلة</Text>
            <Text style={styles.actionSubtitle}>
              {showDiagnosisForm ? 'إخفاء' : 'تشخيص'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionCard, styles.actionCard3]}
            onPress={handleOpenCamera}
            disabled={loading}
          >
            <View style={styles.actionGradient} />
            <Text style={styles.actionIcon}>📸</Text>
            <Text style={styles.actionTitle}>كاميرا التحليل</Text>
            <Text style={styles.actionSubtitle}>
              {loading ? 'جاري التحليل' : 'التقط صورة'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {showCarForm && (
        <>
          <TouchableOpacity
            style={styles.overlay}
            activeOpacity={1}
            onPress={() => setShowCarForm(false)}
          />
          <Animated.View style={styles.formCard}>
            <View style={styles.formHeader}>
              <View style={styles.formIconBox}>
                <Text style={styles.formIcon}>🚗</Text>
              </View>
              <Text style={styles.formTitle}>معلومات السيارة</Text>
              <TouchableOpacity onPress={() => setShowCarForm(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.rowContainer}>
              <View style={[styles.column, styles.columnWithMargin]}>
                <Text style={styles.inputLabel}>العلامة التجارية</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="مثال: تويوتا"
                  placeholderTextColor="#666"
                  value={carBrand}
                  onChangeText={setCarBrand}
                />
              </View>
              <View style={[styles.column, styles.columnWithMargin]}>
                <Text style={styles.inputLabel}>الموديل</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="مثال: كامري"
                  placeholderTextColor="#666"
                  value={carModel}
                  onChangeText={setCarModel}
                />
              </View>
              <View style={styles.column}>
                <Text style={styles.inputLabel}>سنة الصنع</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="مثال: 2020"
                  placeholderTextColor="#666"
                  value={carYear}
                  onChangeText={setCarYear}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.rowContainer}>
              <View style={[styles.column, styles.columnWithMargin]}>
                <Text style={styles.inputLabel}>الكيلومترات</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="المسافة المقطوعة"
                  placeholderTextColor="#666"
                  value={currentMileage}
                  onChangeText={setCurrentMileage}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.column}>
                <Text style={styles.inputLabel}>مستوى الوقود</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="النسبة المئوية"
                  placeholderTextColor="#666"
                  value={fuelLevel}
                  onChangeText={setFuelLevel}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.rowContainer}>
              <View style={[styles.column, styles.columnWithMargin]}>
                <Text style={styles.inputLabel}>آخر تغيير زيت</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#666"
                  value={lastOilChange}
                  onChangeText={setLastOilChange}
                />
              </View>
              <View style={styles.column}>
                <Text style={styles.inputLabel}>آخر صيانة</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#666"
                  value={lastMaintenance}
                  onChangeText={setLastMaintenance}
                />
              </View>
            </View>

            <Text style={styles.inputLabel}>معلومات إضافية</Text>
            <TextInput
              style={[styles.formInput, styles.textArea]}
              placeholder="أي معلومات إضافية عن السيارة..."
              placeholderTextColor="#666"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSaveCarInfo}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0a0e27" />
              ) : (
                <>
                  <Text style={styles.submitButtonIcon}>💾</Text>
                  <Text style={styles.submitButtonText}>حفظ وتحليل</Text>
                </>
              )}
            </TouchableOpacity>

            {analysisResult ? (
              <View style={styles.resultCardSuccess}>
                <Text style={styles.resultIcon}>✅</Text>
                <Text style={styles.resultTitle}>نتيجة التحليل</Text>
                <Text style={styles.resultText}>{analysisResult}</Text>
              </View>
            ) : null}
          </Animated.View>
        </>
      )}

      {showDiagnosisForm && (
        <>
          <TouchableOpacity
            style={styles.overlay}
            activeOpacity={1}
            onPress={() => setShowDiagnosisForm(false)}
          />
          <Animated.View style={styles.formCard}>
            <View style={styles.formHeader}>
              <View style={styles.formIconBox}>
                <Text style={styles.formIcon}>🔧</Text>
              </View>
              <Text style={styles.formTitle}>تشخيص المشكلة</Text>
              <TouchableOpacity onPress={() => setShowDiagnosisForm(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.formInput, styles.textArea]}
              placeholder="اشرح المشكلة بالتفصيل..."
              placeholderTextColor="#666"
              value={problemDescription}
              onChangeText={setProblemDescription}
              multiline
              numberOfLines={6}
            />

            <TouchableOpacity
              style={styles.imagePickerButton}
              onPress={pickImage}
            >
              <Text style={styles.imagePickerIcon}>📷</Text>
              <Text style={styles.imagePickerText}>
                {selectedImages.length > 0
                  ? `✓ ${selectedImages.length} صورة`
                  : 'إضافة صور (اختياري)'}
              </Text>
            </TouchableOpacity>

            {selectedImages.length > 0 && (
              <ScrollView horizontal style={styles.imagesPreview}>
                {selectedImages.map((img, index) => (
                  <Image
                    key={index}
                    source={{ uri: img.uri }}
                    style={styles.previewImage}
                  />
                ))}
              </ScrollView>
            )}

            <TouchableOpacity
              style={[styles.submitButton, styles.submitButtonDanger]}
              onPress={handleDiagnoseProblem}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0a0e27" />
              ) : (
                <>
                  <Text style={styles.submitButtonIcon}>🔍</Text>
                  <Text style={styles.submitButtonText}>تشخيص المشكلة</Text>
                </>
              )}
            </TouchableOpacity>

            {diagnosisResult ? (
              <View style={styles.resultCardWarning}>
                <Text style={styles.resultIcon}>⚠️</Text>
                <Text style={styles.resultTitle}>نتيجة التشخيص</Text>
                <Text style={styles.resultText}>{diagnosisResult}</Text>
              </View>
            ) : null}
          </Animated.View>
        </>
      )}

      <View style={styles.historySection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionIcon}>📋</Text>
          <Text style={styles.sectionTitle}>التحليلات الأخيرة</Text>
        </View>

        {recentAnalyses.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>لا توجد تحليلات سابقة</Text>
            <Text style={styles.emptySubtext}>ابدأ بإضافة معلومات سيارتك</Text>
          </View>
        ) : (
          recentAnalyses.map(analysis => (
            <View key={analysis.id} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <View style={styles.historyIconBox}>
                  <Text style={styles.historyIcon}>
                    {analysis.analysis_type === 'condition_analysis'
                      ? '🔍'
                      : '🔧'}
                  </Text>
                </View>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyType}>
                    {analysis.analysis_type === 'condition_analysis'
                      ? 'تحليل حالة السيارة'
                      : 'تشخيص مشكلة'}
                  </Text>
                  <Text style={styles.historyDate}>
                    {formatDate(analysis.created_at)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    analysis.status === 'completed'
                      ? styles.statusSuccess
                      : styles.statusPending,
                  ]}
                >
                  <Text style={styles.statusText}>
                    {analysis.status === 'completed' ? '✓ مكتمل' : '⏳ معالجة'}
                  </Text>
                </View>
              </View>
              <Text style={styles.historyResult} numberOfLines={3}>
                {analysis.analysis_result}
              </Text>
              {analysis.car_info && (
                <View style={styles.carInfoBadge}>
                  <Text style={styles.carInfoIcon}>🚗</Text>
                  <Text style={styles.carInfoText}>
                    {analysis.car_info.car_brand} {analysis.car_info.car_model}{' '}
                    {analysis.car_info.car_year}
                  </Text>
                </View>
              )}

              <View style={styles.historyActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => handleViewFullResult(analysis)}
                  disabled={loadingFullData}
                >
                  {loadingFullData ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Text style={styles.actionButtonIcon}>👁️</Text>
                      <Text style={styles.actionButtonText}>عرض</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={() => handleViewDetails(analysis)}
                  disabled={loadingFullData}
                >
                  {loadingFullData ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Text style={styles.actionButtonIcon}>📋</Text>
                      <Text style={styles.actionButtonText}>تفاصيل</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteAnalysis(analysis.id)}
                >
                  <Text style={styles.actionButtonIcon}>🗑️</Text>
                  <Text style={styles.actionButtonText}>حذف</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );

  const renderHistory = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.historyHeaderSection}>
        <Text style={styles.historyTitle}>📊 سجل التحليلات الكامل</Text>
        <Text style={styles.historySubtitle}>
          إجمالي التحليلات: {allAnalyses.length}
        </Text>
      </View>

      {allAnalyses.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>لا توجد تحليلات مسجلة</Text>
          <Text style={styles.emptySubtext}>
            ابدأ بإضافة معلومات سيارتك أو تشخيص مشكلة
          </Text>
        </View>
      ) : (
        allAnalyses.map(analysis => (
          <View key={analysis.id} style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <View style={styles.historyIconBox}>
                <Text style={styles.historyIcon}>
                  {analysis.analysis_type === 'condition_analysis'
                    ? '🔍'
                    : '🔧'}
                </Text>
              </View>
              <View style={styles.historyInfo}>
                <Text style={styles.historyType}>
                  {analysis.analysis_type === 'condition_analysis'
                    ? 'تحليل حالة السيارة'
                    : 'تشخيص مشكلة'}
                </Text>
                <Text style={styles.historyDate}>
                  {formatDate(analysis.created_at)}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  analysis.status === 'completed'
                    ? styles.statusSuccess
                    : styles.statusPending,
                ]}
              >
                <Text style={styles.statusText}>
                  {analysis.status === 'completed' ? '✓ مكتمل' : '⏳ معالجة'}
                </Text>
              </View>
            </View>

            <Text style={styles.historyResult} numberOfLines={3}>
              {analysis.analysis_result}
            </Text>

            {analysis.car_info && (
              <View style={styles.carInfoBadge}>
                <Text style={styles.carInfoIcon}>🚗</Text>
                <Text style={styles.carInfoText}>
                  {analysis.car_info.car_brand} {analysis.car_info.car_model}{' '}
                  {analysis.car_info.car_year}
                </Text>
              </View>
            )}

            <View style={styles.historyActions}>
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => handleViewFullResult(analysis)}
                disabled={loadingFullData}
              >
                {loadingFullData ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={styles.actionButtonIcon}>👁️</Text>
                    <Text style={styles.actionButtonText}>عرض</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => handleViewDetails(analysis)}
                disabled={loadingFullData}
              >
                {loadingFullData ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Text style={styles.actionButtonIcon}>📋</Text>
                    <Text style={styles.actionButtonText}>تفاصيل</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteAnalysis(analysis.id)}
              >
                <Text style={styles.actionButtonIcon}>🗑️</Text>
                <Text style={styles.actionButtonText}>حذف</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  if (showSplash) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#0a0e27" />
        <Animated.View
          style={[
            styles.splashContent,
            {
              transform: [{ scale: splashScale }, { rotate: spin }],
            },
          ]}
        >
          <View style={styles.splashIconContainer}>
            <Text style={styles.splashIcon}>🚗</Text>
          </View>
        </Animated.View>
        <Animated.View style={{ opacity: splashScale }}>
          <Text style={styles.splashTitle}>مساعد السيارة الذكي</Text>
          <Text style={styles.splashSubtitle}>AI Car Assistant</Text>
        </Animated.View>
        <ActivityIndicator
          size="large"
          color="#00d9ff"
          style={{ marginTop: 40 }}
        />
      </View>
    );
  }

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#0a0e27" />
        <Animated.View style={[styles.authContainer, { opacity: fadeAnim }]}>
          <View style={styles.authHeader}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoIcon}>🚗</Text>
              <View style={styles.logoGlow} />
            </View>
            <Text style={styles.authTitle}>مساعد السيارة الذكي</Text>
            <Text style={styles.authSubtitle}>
              {isRegister ? '✨ إنشاء حساب جديد' : '👋 مرحباً بعودتك'}
            </Text>
          </View>

          <View style={styles.authForm}>
            {isRegister && (
              <View style={styles.inputContainer}>
                <View style={styles.inputIconBox}>
                  <Text style={styles.inputIcon}>👤</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="الاسم الكامل"
                  placeholderTextColor="#666"
                  value={name}
                  onChangeText={setName}
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <View style={styles.inputIconBox}>
                <Text style={styles.inputIcon}>✉️</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="البريد الإلكتروني"
                placeholderTextColor="#666"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <View style={styles.inputIconBox}>
                <Text style={styles.inputIcon}>🔒</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                placeholderTextColor="#666"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#0a0e27" />
              ) : (
                <>
                  <Text style={styles.primaryButtonText}>
                    {isRegister ? 'إنشاء حساب' : 'تسجيل الدخول'}
                  </Text>
                  <Text style={styles.buttonArrow}>→</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => setIsRegister(!isRegister)}
            >
              <Text style={styles.switchButtonText}>
                {isRegister
                  ? 'لديك حساب؟ تسجيل الدخول'
                  : 'ليس لديك حساب؟ إنشاء حساب'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0e27" />

      {renderHeader()}

      {currentView === 'dashboard' ? renderDashboard() : renderHistory()}

      <Modal
        visible={showFullResult}
        animationType="slide"
        presentationStyle="fullScreen"
        statusBarTranslucent={true}
      >
        <SafeAreaView style={styles.fullResultContainer}>
          <View style={styles.fullResultHeader}>
            <Text style={styles.fullResultTitle}>نتيجة التحليل الكاملة</Text>
            <TouchableOpacity
              style={styles.fullResultCloseButton}
              onPress={() => setShowFullResult(false)}
            >
              <Text style={styles.fullResultCloseIcon}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.fullResultContent}
            contentContainerStyle={styles.fullResultContentContainer}
            showsVerticalScrollIndicator={true}
          >
            {loadingFullData ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00d9ff" />
                <Text style={styles.loadingText}>جاري تحميل البيانات...</Text>
              </View>
            ) : (
              <Text style={styles.fullResultText}>{fullResultContent}</Text>
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.fullResultBackButton}
            onPress={() => setShowFullResult(false)}
          >
            <Text style={styles.fullResultBackButtonText}>العودة للرئيسية</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>

      <Modal
        visible={showDetailsModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.modalIconBox}>
              <Text style={styles.modalIcon}>
                {selectedAnalysis?.analysis_type === 'condition_analysis'
                  ? '🔍'
                  : '🔧'}
              </Text>
            </View>
            <Text style={styles.modalTitle}>
              {selectedAnalysis?.analysis_type === 'condition_analysis'
                ? 'تفاصيل تحليل الحالة'
                : 'تفاصيل التشخيص'}
            </Text>
            <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
              <Text style={styles.modalCloseButton}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalBody}
            showsVerticalScrollIndicator={false}
          >
            {loadingFullData ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#00d9ff" />
                <Text style={styles.loadingText}>جاري تحميل البيانات...</Text>
              </View>
            ) : selectedAnalysis ? (
              <>
                <View style={styles.detailRow}>
                  <View
                    style={[
                      styles.detailStatusBadge,
                      selectedAnalysis.status === 'completed'
                        ? styles.statusSuccess
                        : styles.statusPending,
                    ]}
                  >
                    <Text style={styles.detailStatusText}>
                      {selectedAnalysis.status === 'completed'
                        ? '✓ مكتمل'
                        : '⏳ معالجة'}
                    </Text>
                  </View>
                  <Text style={styles.detailLabel}>الحالة:</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailValue}>
                    {formatDate(selectedAnalysis.created_at)}
                  </Text>
                  <Text style={styles.detailLabel}>التاريخ:</Text>
                </View>

                <View style={styles.detailRow}>
                  <Text style={styles.detailValue}>
                    {selectedAnalysis.analysis_type === 'condition_analysis'
                      ? 'تحليل حالة السيارة'
                      : 'تشخيص مشكلة'}
                  </Text>
                  <Text style={styles.detailLabel}>النوع:</Text>
                </View>

                {selectedAnalysis.car_info && (
                  <>
                    <View style={styles.sectionDivider}>
                      <Text style={styles.sectionDividerText}>
                        معلومات السيارة
                      </Text>
                    </View>

                    <View style={styles.modalRowContainer}>
                      <View
                        style={[
                          styles.modalColumn,
                          styles.modalColumnWithMargin,
                        ]}
                      >
                        <Text style={styles.modalDetailLabel}>العلامة:</Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.car_brand || 'غير محدد'}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.modalColumn,
                          styles.modalColumnWithMargin,
                        ]}
                      >
                        <Text style={styles.modalDetailLabel}>الموديل:</Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.car_model || 'غير محدد'}
                        </Text>
                      </View>
                      <View style={styles.modalColumn}>
                        <Text style={styles.modalDetailLabel}>السنة:</Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.car_year || 'غير محدد'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.modalRowContainer}>
                      <View
                        style={[
                          styles.modalColumn,
                          styles.modalColumnWithMargin,
                        ]}
                      >
                        <Text style={styles.modalDetailLabel}>
                          الكيلومترات:
                        </Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.current_mileage
                            ? `${selectedAnalysis.car_info.current_mileage} كم`
                            : 'غير محدد'}
                        </Text>
                      </View>
                      <View style={styles.modalColumn}>
                        <Text style={styles.modalDetailLabel}>الوقود:</Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.fuel_level
                            ? `${selectedAnalysis.car_info.fuel_level}%`
                            : 'غير محدد'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.modalRowContainer}>
                      <View
                        style={[
                          styles.modalColumn,
                          styles.modalColumnWithMargin,
                        ]}
                      >
                        <Text style={styles.modalDetailLabel}>
                          آخر تغيير زيت:
                        </Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.last_oil_change
                            ? formatDate(
                                selectedAnalysis.car_info.last_oil_change,
                              )
                            : 'غير محدد'}
                        </Text>
                      </View>
                      <View style={styles.modalColumn}>
                        <Text style={styles.modalDetailLabel}>آخر صيانة:</Text>
                        <Text style={styles.modalDetailValue}>
                          {selectedAnalysis.car_info.last_maintenance
                            ? formatDate(
                                selectedAnalysis.car_info.last_maintenance,
                              )
                            : 'غير محدد'}
                        </Text>
                      </View>
                    </View>

                    {selectedAnalysis.car_info.notes && (
                      <View style={styles.modalNotesContainer}>
                        <Text style={styles.modalDetailLabel}>الملاحظات:</Text>
                        <View style={styles.notesBox}>
                          <Text style={styles.notesText}>
                            {selectedAnalysis.car_info.notes}
                          </Text>
                        </View>
                      </View>
                    )}
                  </>
                )}

                {selectedAnalysis.problem_description && (
                  <>
                    <View style={styles.sectionDivider}>
                      <Text style={styles.sectionDividerText}>وصف المشكلة</Text>
                    </View>

                    <View style={styles.resultBox}>
                      <Text style={styles.resultBoxText}>
                        {selectedAnalysis.problem_description}
                      </Text>
                    </View>
                  </>
                )}

                <View style={styles.sectionDivider}>
                  <Text style={styles.sectionDividerText}>نتيجة التحليل</Text>
                </View>

                <View style={styles.resultBox}>
                  <Text style={styles.resultBoxText}>
                    {selectedAnalysis.analysis_result}
                  </Text>
                </View>

                {selectedAnalysis.additional_data && (
                  <>
                    <View style={styles.sectionDivider}>
                      <Text style={styles.sectionDividerText}>
                        بيانات إضافية
                      </Text>
                    </View>

                    <View style={styles.resultBox}>
                      <Text style={styles.resultBoxText}>
                        {JSON.stringify(
                          selectedAnalysis.additional_data,
                          null,
                          2,
                        )}
                      </Text>
                    </View>
                  </>
                )}
              </>
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyIcon}>❌</Text>
                <Text style={styles.emptyText}>لا توجد بيانات متاحة</Text>
              </View>
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.modalCloseBtn}
            onPress={() => setShowDetailsModal(false)}
          >
            <Text style={styles.modalCloseBtnText}>إغلاق</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },

  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 998,
  },

  header: {
    backgroundColor: '#1a1f3a',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.2)',
  },
  menuButton: {
    padding: 8,
  },
  menuIcon: {
    fontSize: 24,
    color: '#00d9ff',
    fontWeight: 'bold',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },

  userIcon: {
    fontSize: 16,
    marginLeft: 6,
  },
  userName: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    maxWidth: 100,
  },

  navMenuContainer: {
    position: 'relative',
  },
  navDropdown: {
    position: 'absolute',
    top: 50,
    left: 0,
    backgroundColor: '#263aabff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(78, 220, 245, 0.49)',
    minWidth: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  navMenuItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  navMenuItemActive: {
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
  },
  navMenuText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    textAlign: 'right',
  },

  userMenuContainer: {
    position: 'relative',
  },
  userDropdown: {
    position: 'absolute',
    top: 50,
    right: 0,
    backgroundColor: '#1a1f3a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
    minWidth: 140,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  userMenuItem: {
    padding: 14,
  },
  userMenuText: {
    fontSize: 16,
    color: '#ff3b30',
    fontWeight: '600',
    textAlign: 'center',
  },

  splashContainer: {
    flex: 1,
    backgroundColor: '#0a0e27',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashContent: {
    marginBottom: 30,
  },
  splashIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#00d9ff',
  },
  splashIcon: {
    fontSize: 60,
  },
  splashTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginTop: 20,
  },
  splashSubtitle: {
    fontSize: 16,
    color: '#00d9ff',
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 2,
  },

  authContainer: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  authHeader: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: '#00d9ff',
    position: 'relative',
  },
  logoGlow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#00d9ff',
    opacity: 0.2,
  },
  logoIcon: {
    fontSize: 50,
  },
  authTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 16,
    color: '#00d9ff',
  },
  authForm: {
    flex: 1,
    backgroundColor: '#1a1f3a',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0a0e27',
    borderRadius: 16,
    marginBottom: 16,
    paddingRight: 16,
    height: 60,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
  },
  inputIconBox: {
    width: 50,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  inputIcon: {
    fontSize: 24,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
    paddingHorizontal: 12,
  },
  primaryButton: {
    backgroundColor: '#00d9ff',
    borderRadius: 16,
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#00d9ff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryButtonText: {
    color: '#0a0e27',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  buttonArrow: {
    fontSize: 20,
    color: '#0a0e27',
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 24,
    alignItems: 'center',
  },
  switchButtonText: {
    color: '#00d9ff',
    fontSize: 16,
  },

  content: {
    flex: 1,
    padding: 16,
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  statCard1: {
    backgroundColor: 'rgba(33, 150, 243, 0.15)',
    borderColor: 'rgba(33, 150, 243, 0.3)',
  },
  statCard2: {
    backgroundColor: 'rgba(33, 150, 243, 0.15)',
    borderColor: 'rgba(33, 150, 243, 0.3)',
  },
  statCard3: {
    backgroundColor: 'rgba(33, 150, 243, 0.15)',
    borderColor: 'rgba(33, 150, 243, 0.3)',
  },
  statGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#ccc',
    textAlign: 'center',
  },

  actionsContainer: {
    marginBottom: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  actionCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
    overflow: 'hidden',
    minHeight: 100,
    justifyContent: 'center',
  },
  actionCard1: {
    backgroundColor: 'rgba(25, 71, 161, 0.8)',
    borderColor: 'rgba(0, 247, 255, 1)',
  },
  actionCard2: {
    backgroundColor: 'rgba(229, 218, 9, 0.54)',
    borderColor: 'rgba(255, 88, 17, 1)',
  },
  actionCard3: {
    backgroundColor: 'rgba(48, 151, 32, 0.77)',
    borderColor: 'rgba(0, 255, 38, 1)',
  },

  actionGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.1,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
    textAlign: 'center',
  },
  actionSubtitle: {
    fontSize: 11,
    color: '#ccc',
    textAlign: 'center',
  },

  formCard: {
    backgroundColor: '#1a1f3a',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
    zIndex: 999,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.2)',
  },
  formIconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  formIcon: {
    fontSize: 28,
  },
  formTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeButton: {
    fontSize: 28,
    color: '#ff3b30',
    padding: 4,
    fontWeight: 'bold',
  },

  submitButton: {
    backgroundColor: '#00d9ff',
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
    marginTop: 8,
    shadowColor: '#00d9ff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  submitButtonDanger: {
    backgroundColor: '#ff3b30',
    shadowColor: '#ff3b30',
  },
  submitButtonIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  submitButtonText: {
    color: '#0a0e27',
    fontSize: 16,
    fontWeight: 'bold',
  },

  imagePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(0, 217, 255, 0.3)',
    borderStyle: 'dashed',
  },
  imagePickerIcon: {
    fontSize: 28,
    marginRight: 8,
  },
  imagePickerText: {
    fontSize: 16,
    color: '#00d9ff',
    fontWeight: '600',
  },
  imagesPreview: {
    marginBottom: 12,
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 12,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'rgba(0, 217, 255, 0.3)',
  },

  resultCardSuccess: {
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  resultCardWarning: {
    backgroundColor: 'rgba(255, 152, 0, 0.15)',
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  resultIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  resultText: {
    fontSize: 15,
    color: '#ccc',
    lineHeight: 22,
  },

  historySection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#1a1f3a',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },

  historyCard: {
    backgroundColor: '#1a1f3a',
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyIcon: {
    fontSize: 24,
  },
  historyInfo: {
    flex: 1,
  },
  historyType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 12,
    color: '#888',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusSuccess: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.5)',
  },
  statusPending: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 152, 0, 0.5)',
  },
  statusText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: 'bold',
  },
  historyResult: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
    marginBottom: 12,
  },
  carInfoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
    marginBottom: 12,
  },
  carInfoIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  carInfoText: {
    fontSize: 12,
    color: '#00d9ff',
    fontWeight: '600',
  },

  historyActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  detailsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 217, 255, 0.15)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  actionButtonIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  actionButtonText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },

  historyHeaderSection: {
    marginBottom: 20,
    backgroundColor: '#1a1f3a',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
  },
  historyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  historySubtitle: {
    fontSize: 16,
    color: '#00d9ff',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#00d9ff',
    textAlign: 'center',
  },

  fullResultContainer: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  fullResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.2)',
    backgroundColor: '#1a1f3a',
  },
  fullResultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  fullResultCloseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  fullResultCloseIcon: {
    fontSize: 20,
    color: '#ff3b30',
    fontWeight: 'bold',
  },
  fullResultContent: {
    flex: 1,
    padding: 20,
  },
  fullResultContentContainer: {
    paddingBottom: 40,
  },
  fullResultText: {
    fontSize: 16,
    color: '#fff',
    lineHeight: 24,
    textAlign: 'right',
  },
  fullResultBackButton: {
    backgroundColor: '#00d9ff',
    margin: 20,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#00d9ff',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  fullResultBackButtonText: {
    color: '#0a0e27',
    fontSize: 18,
    fontWeight: 'bold',
  },

  modalContainer: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.2)',
    backgroundColor: '#1a1f3a',
  },
  modalIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalIcon: {
    fontSize: 24,
  },
  modalTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalCloseButton: {
    fontSize: 24,
    color: '#ff3b30',
    padding: 4,
    fontWeight: 'bold',
  },
  modalBody: {
    flex: 1,
    padding: 20,
  },
  modalCloseBtn: {
    backgroundColor: '#ff3b30',
    margin: 20,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  modalCloseBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  detailLabel: {
    fontSize: 16,
    color: '#00d9ff',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: 12,
  },
  detailStatusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  detailStatusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  sectionDivider: {
    paddingVertical: 16,
    marginTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 217, 255, 0.3)',
  },
  sectionDividerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00d9ff',
    textAlign: 'center',
  },
  resultBox: {
    backgroundColor: '#1a1f3a',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
  },
  resultBoxText: {
    fontSize: 15,
    color: '#fff',
    lineHeight: 22,
    textAlign: 'right',
  },

  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  column: {
    flex: 1,
  },
  columnWithMargin: {
    marginRight: 6,
  },

  textArea: {
    height: 80,
    textAlignVertical: 'top',
    marginTop: 4,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#00d9ff',
    marginBottom: 6,
    textAlign: 'right',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-end',
  },
  formInput: {
    backgroundColor: '#0a0e27',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
    textAlign: 'right',
    height: 46,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  userButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.3)',
    maxWidth: 150,
  },

  userInfo: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  userInfoName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  userInfoEmail: {
    fontSize: 12,
    color: '#00d9ff',
    textAlign: 'center',
  },

  modalRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  modalColumn: {
    flex: 1,
  },
  modalColumnWithMargin: {
    marginRight: 12,
  },
  modalDetailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00d9ff',
    marginBottom: 4,
    textAlign: 'right',
  },
  modalDetailValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
    textAlign: 'right',
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
    minHeight: 40,
  },
  modalNotesContainer: {
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  notesBox: {
    backgroundColor: 'rgba(0, 217, 255, 0.1)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 217, 255, 0.2)',
    marginTop: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#fff',
    lineHeight: 20,
    textAlign: 'right',
  },
});

export default App;
