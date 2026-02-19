import { BaseService } from '../base.service';

export class ComplianceService extends BaseService {

  constructor() {
    super();
    this.baseUrl = import.meta.env.VITE_API_BASE_URL;
  }

  addCompliance(formData) {
    return fetch(`${this.baseUrl}/compliance`, {
      method: "POST",
      body: formData
    }).then(res => res.json());
  }

  getCompliance() {
    return this.callApi(`${this.baseUrl}/compliance`, 'GET');
  }

  updateCompliance(id, formData) {
    return fetch(`${this.baseUrl}/compliance/${id}`, {
      method: "PUT",
      body: formData
    }).then(res => res.json());
  }

  deleteCompliance(id) {
    return this.callApi(`${this.baseUrl}/compliance/${id}`, 'DELETE');
  }

  toggleStatus(id) {
    return this.callApi(`${this.baseUrl}/compliance/status/${id}`, 'PATCH');
  }
}
