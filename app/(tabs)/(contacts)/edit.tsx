// app/(tabs)/(contacts)/edit.tsx
import { getContactById, updateContact } from "@/apis/contactApi";
import { ContactFormData, ContactTag } from "@/types";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import { useForm } from "react-hook-form";
import { Alert, Text, View } from "react-native";
import * as yup from "yup";
import ContactForm from "../../../components/ContactForm";

const phoneRegExp = /^(0|\+84)(3|5|7|8|9)\d{8}$/;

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

export default function EditContactScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data: contactToEdit } = useQuery({
    queryKey: ["contacts", id],
    queryFn: () => getContactById(String(id)),
    enabled: !!id,
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      tag: ContactTag.Friend,
    },
  });

  // Cập nhật form khi dữ liệu contact được tải
  React.useEffect(() => {
    if (contactToEdit) {
      const { name, phone, tag } = contactToEdit as {
        name: string;
        phone: string;
        tag: ContactTag;
      };
      reset({ name, phone, tag });
    }
  }, [contactToEdit, reset]);

  const { mutate: updateContactMutate } = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number | string;
      data: {
        name: string;
        phone: string;
        tag: ContactTag;
        isBlocked?: boolean;
      };
    }) => {
      return await updateContact(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      Alert.alert("Thành công", "Cập nhật contact thành công!");
      router.back();
    },
    onError: (error: any) => {
      Alert.alert(
        "Lỗi",
        error?.response?.data?.message || "Cập nhật thất bại"
      );
    },
  });

  const onSubmit = (data: ContactFormData) => {
    if (!contactToEdit) return;

    const updatedData = { ...contactToEdit, ...data };
    console.log("Dữ liệu cập nhật:", updatedData);

    // ✅ Gọi đúng biến mutate
    updateContactMutate({ id: updatedData.id, data: updatedData });
  };

  if (!contactToEdit) {
    return (
      <View>
        <Text>Không tìm thấy liên hệ.</Text>
      </View>
    );
  }

  return (
    <ContactForm
      control={control}
      errors={errors}
      onSubmit={handleSubmit(onSubmit)}
      isEdit
    />
  );
}
