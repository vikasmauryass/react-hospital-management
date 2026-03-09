import API from "../../api/axios";

export const loginUserAPI = async (data) => {
  const response = await API.post("/auth/login", data);
  return response.data;
};