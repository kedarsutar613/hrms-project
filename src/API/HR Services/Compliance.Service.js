import { BaseService } from '../base.service';

export class ComplianceService extends BaseService {

  constructor() {
    super();
    this.baseUrl = import.meta.env.VITE_API_BASE_URL;

    console.log("API BASE URL =>", this.baseUrl);
  }

  addCompliance(formData) {
    return this.callApi(
      `${this.baseUrl}/compliance`,
      'POST',
      
      formData,
      true
    );
  }

  getCompliance() {
    return this.callApi(
      `${this.baseUrl}/compliance`,
      'GET'
    );
  }

  updateCompliance(id, formData) {
    return this.callApi(
      `${this.baseUrl}/compliance/${id}`,
      'PUT',
      {},
      formData,
      true
    );
  }

  deleteCompliance(id) {
    return this.callApi(
      `${this.baseUrl}/compliance/${id}`,
      'DELETE'
    );
  }

  toggleStatus(id) {
    return this.callApi(
      `${this.baseUrl}/compliance/status/${id}`,
      'PATCH'
    );
  }
}
