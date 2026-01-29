import { BaseService } from '../base.service';
import axios from 'axios';

export class CompanyService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  addCompany = async (companyData) => {
    return axios.post(`${this.resourceUrl}/companies`, companyData, {
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'multipart/form-data',
      },
    });
  };
  getCompanies = async () => {
    return this.callApi(`${this.resourceUrl}/companies`, 'GET', this.headers);
  };

  deleteCompany = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/companies/${id}`,
      'DELETE',
      this.headers
    );
  };
toggleCompanyStatus = async (id) => {
  return this.callApi(
    `${this.resourceUrl}/companies/toggle-status/${id}`,
    'PATCH'
  );
};





  updateCompany = async (id, companyData) => {
    return axios.put(`${this.resourceUrl}/companies/${id}`, companyData, {
      headers: {
        ...this.getAuthHeaders(),
        'Content-Type': 'multipart/form-data',
      },
    });
  };

  // Optional: Add a helper in BaseService to get auth headers without content-type
  getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };
}
