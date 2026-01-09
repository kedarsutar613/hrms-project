import axios from 'axios';

export class BaseService {
  constructor() {
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  getAuthHeaders = () => {
    const token = localStorage.getItem('token')?.replace(/"/g, '');
    console.log({token});
    return {
      Authorization: token ? `Bearer ${token}` : '',
    };
  };

  async callApi(
    url,
    method = 'GET',
    headers = {},
    data = undefined,
    params = null,
    responseType = 'json',
    fullResponse = false,
    extractKey = null
  ) {
    try {
      // ✅ Always read the latest token
      const freshAuthHeaders = this.getAuthHeaders();

      // ✅ Let caller-specified headers be merged, but ensure fresh auth wins
      const mergedHeaders = {
        ...headers,
        ...freshAuthHeaders,
      };

      const config = {
        url,
        method,
        headers: mergedHeaders,
        data,
        params,
        responseType,
      };

      // ✅ Auto-handle FormData (multipart)
      if (data instanceof FormData) {
        delete config.headers['Content-Type']; // Let browser set it
      } else if (data && typeof data === 'object') {
        config.headers['Content-Type'] =
          config.headers['Content-Type'] || 'application/json';
      }

      // ✅ Make request with fresh token
      const response = await axios(config);

      // ✅ Return options
      if (fullResponse) return response;
      if (extractKey && response.data?.[extractKey])
        return response.data[extractKey];

      return response.data;
    } catch (error) {
      console.error('❌ API Error:', {
        url,
        method,
        message: error.message,
        status: error.response?.status,
        response: error.response?.data || error.response,
      });

      throw (
        error.response?.data || {
          message: 'Unexpected API error',
          status: error.response?.status,
        }
      );
    }
  }
}