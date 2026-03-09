import axiosInstance from "../../services/axiosInstance";

export const getRolesAPI = async () => {
  const response = await axiosInstance.get("/roles");
  return response.data;
};

export const createRoleAPI = async (data) => {
  const response = await axiosInstance.post("/roles", data);
  return response.data;
};