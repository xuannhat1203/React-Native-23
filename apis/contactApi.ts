import axiosInstance from "@/utils/axiosInstance";

export const createContact = async (data: {
    name: string;
    phone: string;
    tag: "FAMILY" | "FRIEND" | "COLLEAGUE" | "OTHER";
    isBlocked?: boolean;
}) => {
    try {
        const response = await axiosInstance.post("contacts", data);
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi tạo contact:", error);
        throw error;
    }
};

export const getAllContacts = async () => {
    try {
        const response = await axiosInstance.get("contacts");
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi lấy danh sách contact:", error);
        throw error;
    }
};

export const getBlockedContacts = async () => {
    try {
        const response = await axiosInstance.get("contacts/blocked");
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi lấy danh sách contact bị chặn:", error);
        throw error;
    }
};
export const getContactById = async (id: number | string) => {
    try {
        const response = await axiosInstance.get(`contacts/${id}`);
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi lấy chi tiết contact:", error);
        throw error;
    }
};

export const updateContact = async (
    id: number | string,
    data: {
        name: string;
        phone: string;
        tag: "FAMILY" | "FRIEND" | "COLLEAGUE" | "OTHER";
        isBlocked?: boolean;
    }
) => {
    try {
        const response = await axiosInstance.put(`contacts/${id}`, data);
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi cập nhật contact:", error);
        throw error;
    }
};

export const toggleBlockContact = async (id: number | string) => {
    try {
        const response = await axiosInstance.patch(`contacts/${id}/toggle-block`);
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi đổi trạng thái chặn:", error);
        throw error;
    }
};
export const deleteContact = async (id: number | string) => {
    try {
        const response = await axiosInstance.delete(`contacts/${id}`);
        return response.data;
    } catch (error) {
        console.log("❌ Lỗi khi xóa contact:", error);
        throw error;
    }
};
