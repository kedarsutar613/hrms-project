// src/API/BaseService.js
import axios from "axios";

export class BaseService {
  async callApi(
    url,
    method = "GET",
    headers = {},
    data = null,
    params = null,
    responseType = "json",
    fullResponse = false,
    extractKey = null
  ) {
    const token = localStorage.getItem("token"); 

    const config = {
      url,
      method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      data,
      params,
      responseType,
    };

    const response = await axios(config);

    if (fullResponse) return response;
    if (extractKey) return response.data[extractKey];
    return response.data;
  }
}
