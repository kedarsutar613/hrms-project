// LocationData.service.js - Service for handling location data from local JSON files

class LocationDataService {
  constructor() {
    this.allIndiaData = null;
    this.initialized = false;
  }

  /**
   * Initialize the service by loading all-india-pincodes.json
   */
  async initialize() {
    if (this.initialized) return;
    
    try {
      const response = await fetch('/data/all-india-pincodes.json');
      this.allIndiaData = await response.json();
      this.initialized = true;
      console.log('Location data initialized successfully');
    } catch (error) {
      console.error('Error loading location data:', error);
      throw new Error('Failed to load location data');
    }
  }

  /**
   * Get all states
   */
  async getStates() {
    await this.initialize();
    return this.allIndiaData?.states || [];
  }

  /**
   * Get all districts
   */
  async getDistricts() {
    await this.initialize();
    // Extract unique districts from pincodes
    const districts = new Map();
    
    Object.values(this.allIndiaData?.pincodes || {}).forEach(pincodesArray => {
      pincodesArray.forEach(item => {
        const key = `${item.state}-${item.district}`;
        if (!districts.has(key)) {
          districts.set(key, {
            district: item.district,
            state: item.state,
            stateCode: item.stateCode
          });
        }
      });
    });
    
    return Array.from(districts.values());
  }

  /**
   * Get districts by state code
   */
  async getDistrictsByState(stateCode) {
    await this.initialize();
    const districts = new Set();
    
    Object.values(this.allIndiaData?.pincodes || {}).forEach(pincodesArray => {
      pincodesArray.forEach(item => {
        if (item.stateCode === stateCode) {
          districts.add(item.district);
        }
      });
    });
    
    return Array.from(districts).sort();
  }

  /**
   * Get pincodes by district and state
   */
  async getPincodesByDistrict(district, state = null) {
    await this.initialize();
    const pincodes = new Set();
    
    Object.values(this.allIndiaData?.pincodes || {}).forEach(pincodesArray => {
      pincodesArray.forEach(item => {
        if (item.district === district) {
          if (!state || item.state === state) {
            pincodes.add(item.pincode);
          }
        }
      });
    });
    
    return Array.from(pincodes).sort();
  }

  /**
   * Get all pincodes for Maharashtra
   */
  async getMaharashtraPincodes() {
    await this.initialize();
    return this.allIndiaData?.pincodes?.maharashtra || [];
  }

  /**
   * Get pincodes for a specific state
   */
  async getPincodesByState(stateCode) {
    await this.initialize();
    const pincodes = [];
    
    Object.values(this.allIndiaData?.pincodes || {}).forEach(pincodesArray => {
      pincodesArray.forEach(item => {
        if (item.stateCode === stateCode) {
          pincodes.push(item.pincode);
        }
      });
    });
    
    return Array.from(new Set(pincodes)).sort();
  }

  /**
   * Search location by pincode
   */
  async searchByPincode(pincode) {
    await this.initialize();
    
    for (const pincodesArray of Object.values(this.allIndiaData?.pincodes || {})) {
      const found = pincodesArray.find(item => item.pincode === pincode);
      if (found) return found;
    }
    
    return null;
  }

  /**
   * Get Maharashtra districts
   */
  async getMaharashtraDistricts() {
    await this.initialize();
    const districts = new Set();
    
    const maharashtraData = this.allIndiaData?.pincodes?.maharashtra || [];
    maharashtraData.forEach(item => {
      districts.add(item.district);
    });
    
    return Array.from(districts).sort();
  }
}

export default new LocationDataService();
