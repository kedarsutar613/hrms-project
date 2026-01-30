import { BaseService } from '../base.service';

export class ComplianceService extends BaseService {

  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // ✅ CREATE COMPLIANCE
  addCompliance = async (formData) => {
    return this.callApi(
      `${this.resourceUrl}/compliance`,
      'POST',
      this.headers,
      formData,
      true // multipart flag
    );
  };

  // ✅ GET ALL COMPLIANCE
  getCompliance = async () => {
    return this.callApi(
      `${this.resourceUrl}/compliance`,
      'GET',
      this.headers
    );
  };

  // ✅ UPDATE COMPLIANCE
  updateCompliance = async (id, formData) => {
    return this.callApi(
      `${this.resourceUrl}/compliance/${id}`,
      'PUT',
      this.headers,
      formData,
      true
    );
  };

  // ✅ DELETE COMPLIANCE
  deleteCompliance = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/compliance/${id}`,
      'DELETE',
      this.headers
    );
  };

}
