import axios from 'axios';

export class BaseService {
  constructor() {
    // ✅ Load token automatically
    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.defaultHeaders = {
      Authorization: token ? `Bearer ${token}` : '',
    };
  }

  async callApi(
    url,
    method = 'GET',
    headers = {},
    data = null,
    params = null,
    responseType = 'json',
    fullResponse = false,
    extractKey = null
  ) {
    try {
      // ✅ Merge default + custom headers
      const mergedHeaders = {
        ...this.defaultHeaders,
        ...headers,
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

      // ✅ Make request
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
