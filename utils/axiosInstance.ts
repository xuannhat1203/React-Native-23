import axios from "axios";
import { Alert } from "react-native";

let accessToken = "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJ4dWFubmhhdDEyMDMyMDA1IiwiaWF0IjoxNzYxNzE5NjA4LCJleHAiOjE3NjE3MjMyMDh9.FuMQpQFfNz3recfTce27jHqtG8FwNCC8n1Ox-AEjFxkfohZdXzJ5DOzF0nzujR7PSgZBMga-e7oUOyj8bRizFQ";

const axiosInstance = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL || "http://192.168.1.243:8080/api/v1/",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
    },
});

// 🟢 Interceptor cho request
axiosInstance.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers["Authorization"] = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);
// 🟢 Interceptor cho response
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Kiểm tra lỗi 401 (Unauthorized)
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Gọi API refresh token
                const response = await axios.post(
                    "https://nest-api-public.ixe-agent.io.vn/api/v1/auths/refresh-token",
                    {
                        refreshToken:
                            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjExMSwiaWF0IjoxNzYwNDMwMTQ3LCJleHAiOjE3NjEwMzQ5NDd9.DIHwwfpFysDEGy8CyFU12Sfj2Q3BpI7PJedj0-Vq9oY",
                    }
                );

                // Lấy accessToken mới
                accessToken = response?.data?.data?.accessToken;

                // Gán lại header mặc định và retry request cũ
                axiosInstance.defaults.headers.common[
                    "Authorization"
                ] = `Bearer ${accessToken}`;
                originalRequest.headers["Authorization"] = `Bearer ${accessToken}`;

                return axiosInstance(originalRequest);
            } catch (refreshError) {
                console.error("Refresh token failed:", refreshError);
                Alert.alert(
                    "Cảnh báo",
                    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
                );
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;