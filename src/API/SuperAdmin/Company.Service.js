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

getPincodesByDistrict = async (districtName) => {
  try {
    const response = await axios.get(
      `${this.resourceUrl}/locations/districts/${districtName}/pincodes`,
      {
        headers: this.getAuthHeaders(),
      }
    );
    return response;
  } catch (error) {
    console.error('Error fetching pincodes:', error);
    throw error;
  }
};


  getNextCompanyCode = async () => {
    return this.callApi(
      `${this.resourceUrl}/companies/next-code`,
      'GET',
      this.getAuthHeaders()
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

