// servers.js - API Configuration
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://127.0.0.1:8000';

// Helper function to get auth token
const getAuthToken = async () => {
  try {
    const token = await AsyncStorage.getItem('auth_token');
    return token;
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

// Helper function to set auth token
const setAuthToken = async token => {
  try {
    await AsyncStorage.setItem('auth_token', token);
  } catch (error) {
    console.error('Error saving token:', error);
  }
};

// Helper function to remove auth token
const removeAuthToken = async () => {
  try {
    await AsyncStorage.removeItem('auth_token');
  } catch (error) {
    console.error('Error removing token:', error);
  }
};

// Main API class
class ApiService {
  constructor() {
    this.baseURL = BASE_URL;
  }

  // Generic request method
  async makeRequest(endpoint, options = {}) {
    const token = await getAuthToken();

    const defaultHeaders = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      method: 'GET',
      headers: defaultHeaders,
      ...options,
    };

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`,
        );
      }

      return data;
    } catch (error) {
      console.error('API Request Error:', error);
      throw error;
    }
  }

  // Authentication methods
  async register(name, email, password, confirmPassword) {
    const response = await this.makeRequest('/api/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation: confirmPassword,
      }),
    });

    if (response.success && response.token) {
      await setAuthToken(response.token);
    }

    return response;
  }

  async login(email, password) {
    const response = await this.makeRequest('/api/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (response.success && response.token) {
      await setAuthToken(response.token);
    }

    return response;
  }

  async logout() {
    try {
      await this.makeRequest('/api/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await removeAuthToken();
    }
  }

  // User methods
  async getUser() {
    return await this.makeRequest('/api/user');
  }

  async getProfile() {
    return await this.makeRequest('/api/profile');
  }

  // Car Assistant methods
  async getDashboard() {
    return await this.makeRequest('/api/car-assistant');
  }

  async getCarInfo() {
    return await this.makeRequest('/api/car-assistant/car-info');
  }

  async saveCarInfo(carData) {
    return await this.makeRequest('/api/car-assistant/car-info', {
      method: 'POST',
      body: JSON.stringify(carData),
    });
  }

  async diagnoseProblem(problemDescription, images = []) {
    const formData = new FormData();
    formData.append('problem_description', problemDescription);

    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('problem_images[]', {
          uri: image.uri,
          type: image.type || 'image/jpeg',
          name: image.name || `image_${index}.jpg`,
        });
      });
    }

    const token = await getAuthToken();

    const response = await fetch(
      `${this.baseURL}/api/car-assistant/diagnose-problem`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      },
    );

    return await response.json();
  }

  async quickImageAnalysis(image) {
    const formData = new FormData();
    formData.append('quick_image', {
      uri: image.uri,
      type: image.type || 'image/jpeg',
      name: image.name || 'quick_analysis.jpg',
    });

    const token = await getAuthToken();

    const response = await fetch(
      `${this.baseURL}/api/car-assistant/quick-image-analysis`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      },
    );

    return await response.json();
  }

  async getAnalysisHistory(page = 1, perPage = 10, type = null) {
    let endpoint = `/api/car-assistant/analysis-history?page=${page}&per_page=${perPage}`;
    if (type) {
      endpoint += `&type=${type}`;
    }
    return await this.makeRequest(endpoint);
  }

  async getAnalysisDetails(id) {
    return await this.makeRequest(`/api/car-assistant/analysis/${id}`);
  }

  async deleteAnalysis(id) {
    return await this.makeRequest(`/api/car-assistant/analysis/${id}`, {
      method: 'DELETE',
    });
  }

  async checkAnalysisStatus(id) {
    return await this.makeRequest(`/api/car-assistant/analysis/${id}/status`);
  }

  async retryAnalysis(id) {
    return await this.makeRequest(`/api/car-assistant/analysis/${id}/retry`, {
      method: 'POST',
    });
  }

  async getLatestAnalyses() {
    return await this.makeRequest('/api/car-assistant/latest-analyses');
  }

  async testGemini() {
    return await this.makeRequest('/api/car-assistant/test-gemini');
  }

  // Products methods
  async getProducts() {
    return await this.makeRequest('/api/products');
  }

  async createProduct(productData) {
    return await this.makeRequest('/api/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async getProduct(id) {
    return await this.makeRequest(`/api/products/${id}`);
  }

  async updateProduct(id, productData) {
    return await this.makeRequest(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id) {
    return await this.makeRequest(`/api/products/${id}`, {
      method: 'DELETE',
    });
  }
}

// Export singleton instance
const apiService = new ApiService();

export default apiService;
export { getAuthToken, setAuthToken, removeAuthToken };
