// LocationData.service.js - Service for handling location data via backend API

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token')?.replace(/"/g, '');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

class LocationDataService {
  /**
   * Get districts by state code via backend API
   */
  async getDistrictsByState(stateCode) {
    try {
      const res = await fetch(`${API_BASE}/locations/states/${stateCode}/districts`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Failed to fetch districts: ${res.status}`);
      const data = await res.json();
      return (data.data || []).map(d => d.districtName || d).sort();
    } catch (error) {
      console.error('getDistrictsByState error:', error);
      return [];
    }
  }

  /**
   * Get pincodes by district via backend API
   */
  async getPincodesByDistrict(district) {
    try {
      const encoded = encodeURIComponent(district);
      const res = await fetch(`${API_BASE}/locations/districts/${encoded}/pincodes`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error(`Failed to fetch pincodes: ${res.status}`);
      const data = await res.json();
      return (data.data || []).sort();
    } catch (error) {
      console.error('getPincodesByDistrict error:', error);
      return [];
    }
  }

  /**
   * Get all pincodes for Maharashtra (legacy stub)
   */
  async getMaharashtraPincodes() {
    return this.getPincodesByDistrict('Mumbai');
  }

  /**
   * Get pincodes for a specific state (stub)
   */
  async getPincodesByState(stateCode) {
    return [];
  }

  /**
   * Search location by pincode
   */
  async searchByPincode(pincode) {
    return null;
  }

  /**
   * Get Maharashtra districts
   */
  async getMaharashtraDistricts() {
    return this.getDistrictsByState(27); // Maharashtra stateCode = 27
  }
}

export default new LocationDataService();

