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
   

    const config = {
      url,
      method,
     headers : {
     
      ...headers,
     },
      data,
      params,
      responseType,
    };

console.log("Request Config: ", config);

    const response = await axios(config);

    console.log("Resposne : ", response)

    if (fullResponse) return response;
    if (extractKey) return response.data[extractKey];
    return response.data;
  }
}
