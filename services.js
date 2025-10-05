const BASE_URL = 'http://192.168.11.104:8000/api';

class ApiService {
  constructor() {
    this.token = null;
  }

  setToken(token) {
    this.token = token;
  }

  getHeaders(isFormData = false) {
    const headers = {
      Accept: 'application/json',
    };

    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request(endpoint, method = 'GET', data = null, isFormData = false) {
    try {
      const config = {
        method,
        headers: this.getHeaders(isFormData),
      };

      if (data) {
        if (isFormData) {
          config.body = data;
        } else {
          config.body = JSON.stringify(data);
        }
      }

      const response = await fetch(`${BASE_URL}${endpoint}`, config);
      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || 'حدث خطأ في الطلب');
      }

      return responseData;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Authentication APIs
  async register(name, email, password) {
    try {
      const response = await this.request('/register', 'POST', {
        name,
        email,
        password,
        password_confirmation: password,
      });

      // التحقق من وجود token في أي مكان في الرد
      const token =
        response.token || response.data?.token || response.access_token;

      if (token) {
        this.setToken(token);
        return {
          success: true,
          token: token,
          message: response.message || 'تم التسجيل بنجاح',
        };
      }

      return {
        success: true,
        ...response,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل التسجيل',
      };
    }
  }

  async login(email, password) {
    try {
      const response = await this.request('/login', 'POST', {
        email,
        password,
      });

      // التحقق من وجود token في أي مكان في الرد
      const token =
        response.token || response.data?.token || response.access_token;

      if (token) {
        this.setToken(token);
        return {
          success: true,
          token: token,
          message: response.message || 'تم تسجيل الدخول بنجاح',
        };
      }

      return {
        success: true,
        ...response,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تسجيل الدخول',
      };
    }
  }

  async logout() {
    try {
      await this.request('/logout', 'POST');
      this.token = null;
      return { success: true };
    } catch (error) {
      this.token = null;
      return { success: false };
    }
  }

  // Car Assistant APIs
  async getDashboard() {
    try {
      return await this.request('/car-assistant');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل لوحة التحكم',
      };
    }
  }

  async getCarInfo() {
    try {
      return await this.request('/car-assistant/car-info');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل معلومات السيارة',
      };
    }
  }

  async saveCarInfo(carData) {
    try {
      const cleanData = {};
      Object.keys(carData).forEach(key => {
        if (carData[key] !== null && carData[key] !== '') {
          cleanData[key] = carData[key];
        }
      });

      return await this.request('/car-assistant/car-info', 'POST', cleanData);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل حفظ معلومات السيارة',
      };
    }
  }

  async diagnoseProblem(problemDescription, images = []) {
    try {
      const formData = new FormData();
      formData.append('problem_description', problemDescription);

      if (images && images.length > 0) {
        images.forEach((image, index) => {
          formData.append(`problem_images[${index}]`, {
            uri: image.uri,
            type: image.type || 'image/jpeg',
            name: image.fileName || `image_${index}.jpg`,
          });
        });
      }

      return await this.request(
        '/car-assistant/diagnose-problem',
        'POST',
        formData,
        true,
      );
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تشخيص المشكلة',
      };
    }
  }

  async checkAnalysisStatus(analysisId) {
    try {
      return await this.request(`/car-assistant/analysis/${analysisId}/status`);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل التحقق من حالة التحليل',
      };
    }
  }

  async getLatestAnalyses() {
    try {
      return await this.request('/car-assistant/latest-analyses');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل التحليلات الأخيرة',
      };
    }
  }

  async retryAnalysis(analysisId) {
    try {
      return await this.request(
        `/car-assistant/analysis/${analysisId}/retry`,
        'POST',
      );
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل إعادة التحليل',
      };
    }
  }

  async quickImageAnalysis(image) {
    try {
      const formData = new FormData();
      formData.append('quick_image', {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.fileName || 'quick_image.jpg',
      });

      return await this.request(
        '/car-assistant/quick-image-analysis',
        'POST',
        formData,
        true,
      );
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحليل الصورة',
      };
    }
  }

  async getAnalysisHistory(page = 1, perPage = 10, type = null) {
    try {
      let endpoint = `/car-assistant/analysis-history?page=${page}&per_page=${perPage}`;

      if (type) {
        endpoint += `&type=${type}`;
      }

      return await this.request(endpoint);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل السجل',
      };
    }
  }

  async showAnalysis(analysisId) {
    try {
      return await this.request(`/car-assistant/analysis/${analysisId}`);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل تفاصيل التحليل',
      };
    }
  }

  // دالة جديدة لجلب البيانات الكاملة للتحليل من API
  async getAnalysisDetails(analysisId) {
    try {
      return await this.request(`/car-assistant/analysis/${analysisId}`);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل البيانات الكاملة للتحليل',
      };
    }
  }

  async deleteAnalysis(analysisId) {
    try {
      return await this.request(
        `/car-assistant/analysis/${analysisId}`,
        'DELETE',
      );
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل حذف التحليل',
      };
    }
  }

  async testGemini() {
    try {
      return await this.request('/car-assistant/test-gemini');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل اختبار الاتصال',
      };
    }
  }

  // Products APIs
  async getProducts() {
    try {
      return await this.request('/products');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل المنتجات',
      };
    }
  }

  async getProduct(id) {
    try {
      return await this.request(`/products/${id}`);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل المنتج',
      };
    }
  }

  async createProduct(productData) {
    try {
      return await this.request('/products', 'POST', productData);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل إنشاء المنتج',
      };
    }
  }

  async updateProduct(id, productData) {
    try {
      return await this.request(`/products/${id}`, 'PUT', productData);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحديث المنتج',
      };
    }
  }

  async deleteProduct(id) {
    try {
      return await this.request(`/products/${id}`, 'DELETE');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل حذف المنتج',
      };
    }
  }

  // User Profile APIs
  async getProfile() {
    try {
      return await this.request('/profile');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل الملف الشخصي',
      };
    }
  }

  async getUser() {
    try {
      return await this.request('/user');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل بيانات المستخدم',
      };
    }
  }

  // Additional Utility APIs
  async getPublicStatus() {
    try {
      return await this.request('/car-assistant/public/status');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل حالة النظام',
      };
    }
  }

  // New function for batch operations
  async batchDeleteAnalyses(analysisIds) {
    try {
      const promises = analysisIds.map(id => this.deleteAnalysis(id));
      const results = await Promise.all(promises);

      const successCount = results.filter(result => result.success).length;
      const failedCount = results.length - successCount;

      return {
        success: true,
        message: `تم حذف ${successCount} تحليل، فشل ${failedCount}`,
        data: {
          successCount,
          failedCount,
          results,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل الحذف المجمع',
      };
    }
  }

  // New function for search and filter
  async searchAnalyses(query, filters = {}) {
    try {
      let endpoint = `/car-assistant/analysis-history?search=${encodeURIComponent(
        query,
      )}`;

      // Add filters to endpoint
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          endpoint += `&${key}=${encodeURIComponent(filters[key])}`;
        }
      });

      return await this.request(endpoint);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل البحث في التحليلات',
      };
    }
  }

  // New function for statistics
  async getDetailedStatistics() {
    try {
      const dashboardData = await this.getDashboard();
      if (dashboardData.success) {
        return {
          success: true,
          data: {
            general: dashboardData.data.statistics,
            recent_analyses: dashboardData.data.recent_analyses,
            car_info: dashboardData.data.car_info,
          },
        };
      }
      return dashboardData;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل الإحصائيات التفصيلية',
      };
    }
  }

  // New function for export data
  async exportAnalysisData(analysisId, format = 'json') {
    try {
      const analysisData = await this.getAnalysisDetails(analysisId);
      if (analysisData.success) {
        // Here you can implement different export formats
        let exportedData;

        switch (format) {
          case 'json':
            exportedData = JSON.stringify(analysisData.data, null, 2);
            break;
          case 'text':
            exportedData = this.formatAnalysisAsText(analysisData.data);
            break;
          default:
            exportedData = analysisData.data;
        }

        return {
          success: true,
          data: exportedData,
          format: format,
          filename: `analysis_${analysisId}.${format}`,
        };
      }
      return analysisData;
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تصدير البيانات',
      };
    }
  }

  // Helper function to format analysis as text
  formatAnalysisAsText(analysisData) {
    let text = 'تفاصيل التحليل\n';
    text += '================\n\n';

    if (analysisData.analysis_type) {
      text += `نوع التحليل: ${
        analysisData.analysis_type === 'condition_analysis'
          ? 'تحليل حالة السيارة'
          : 'تشخيص مشكلة'
      }\n`;
    }

    if (analysisData.created_at) {
      text += `التاريخ: ${analysisData.created_at}\n`;
    }

    if (analysisData.status) {
      text += `الحالة: ${
        analysisData.status === 'completed' ? 'مكتمل' : 'قيد المعالجة'
      }\n`;
    }

    text += '\n';

    if (analysisData.car_info) {
      text += 'معلومات السيارة:\n';
      text += '----------------\n';
      Object.keys(analysisData.car_info).forEach(key => {
        if (analysisData.car_info[key]) {
          const label = this.getCarInfoLabel(key);
          text += `${label}: ${analysisData.car_info[key]}\n`;
        }
      });
      text += '\n';
    }

    if (analysisData.problem_description) {
      text += 'وصف المشكلة:\n';
      text += '-------------\n';
      text += `${analysisData.problem_description}\n\n`;
    }

    if (analysisData.analysis_result) {
      text += 'نتيجة التحليل:\n';
      text += '--------------\n';
      text += `${analysisData.analysis_result}\n`;
    }

    return text;
  }

  // Helper function to get Arabic labels for car info
  getCarInfoLabel(key) {
    const labels = {
      car_brand: 'العلامة التجارية',
      car_model: 'الموديل',
      car_year: 'سنة الصنع',
      current_mileage: 'المسافة المقطوعة',
      last_oil_change: 'آخر تغيير زيت',
      last_maintenance: 'آخر صيانة',
      fuel_level: 'مستوى الوقود',
      notes: 'ملاحظات',
    };

    return labels[key] || key;
  }

  // New function for image management
  async uploadImages(images, type = 'problem') {
    try {
      const formData = new FormData();

      images.forEach((image, index) => {
        formData.append(`images[${index}]`, {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.fileName || `image_${index}.jpg`,
        });
      });

      formData.append('type', type);

      return await this.request(
        '/car-assistant/upload-images',
        'POST',
        formData,
        true,
      );
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل رفع الصور',
      };
    }
  }

  // New function for notifications
  async getNotifications() {
    try {
      return await this.request('/notifications');
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحميل الإشعارات',
      };
    }
  }

  // New function for settings
  async updateSettings(settings) {
    try {
      return await this.request('/settings', 'POST', settings);
    } catch (error) {
      return {
        success: false,
        message: error.message || 'فشل تحديث الإعدادات',
      };
    }
  }
}

export default new ApiService();
