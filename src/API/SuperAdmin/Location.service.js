import { BaseService } from "../base.service";

export class LocationService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }


  getStates = async () => {
    return this.callApi(
      `${this.resourceUrl}/locations/states`,
      "GET",
      this.headers
    );
  };

  getDistricts = async (stateId) => {
    return this.callApi(
      `${this.resourceUrl}/locations/states/${stateId}/districts`,
      "GET",
        this.headers
    );
  };

  getCountrycode = async () => {
    return this.callApi(
      `${this.resourceUrl}/locations/country-codes`,
      "GET",
      this.headers
    );
}

}
