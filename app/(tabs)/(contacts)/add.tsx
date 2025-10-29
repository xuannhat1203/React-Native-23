// app/(tabs)/(contacts)/add.tsx
import { createContact } from "@/apis/contactApi";
import { ContactFormData, ContactTag } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { Alert } from "react-native";
import * as yup from "yup";
import ContactForm from "../../../components/ContactForm";

// Regex SĐT Việt Nam phổ biến (đầu 03/05/07/08/09 + 8 số)
const phoneRegExp = /^(0|\+84)(3|5|7|8|9)\d{8}$/;

// Định nghĩa schema validation
const schema = yup.object().shape({
  name: yup
    .string()
    .required("Tên là bắt buộc")
    .min(3, "Tên phải có ít nhất 3 ký tự"),
  phone: yup
    .string()
    .required("SĐT là bắt buộc")
    .matches(phoneRegExp, "Số điện thoại không hợp lệ"),
  tag: yup.string().oneOf(Object.values(ContactTag)).required(),
});

export default function AddContactScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      tag: ContactTag.Friend,
    },
  });

  const { mutate: createContactMutate, isPending } = useMutation({
    mutationFn: async (data: { name: string; phone: string; tag: ContactTag }) => {
      return await createContact({ ...data });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      Alert.alert("Thành công", "Tạo liên hệ thành công!");
      router.back();
    },
    onError: (error: any) => {
      Alert.alert("Lỗi", error?.response?.data?.message || "Tạo liên hệ thất bại");
    },
  });

  const onSubmit = (data: ContactFormData) => {
    createContactMutate(data);
  };

  return (
    <ContactForm
      control={control}
      errors={errors}
      onSubmit={handleSubmit(onSubmit)}
    />
  );
}
