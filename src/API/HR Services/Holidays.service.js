import { BaseService } from '../base.service';

export class HolidayService extends BaseService {
  constructor() {
    super();

    // ✅ Get token safely
    const token = localStorage.getItem('token')?.replace(/"/g, '');

    // ✅ Headers
    this.headers = {
      ...(token && { Authorization: `Bearer ${token}` }),
      'Content-Type': 'application/json',
    };

  
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // ➕ Add Holiday
  addHoliday = async (holidayData) => {
    return this.callApi(
      `${this.resourceUrl}/holidays-master`,
      'POST',
      this.headers,
      holidayData
    );
  };


  getHolidays = async () => {
    return this.callApi(
      `${this.resourceUrl}/holidays-master`,
      'GET',
      this.headers
    );
  };

  // ❌ Delete Holiday (optional but recommended)
  deleteHoliday = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/holidays-master/${id}`,
      'DELETE',
      this.headers
    );
  };
}
