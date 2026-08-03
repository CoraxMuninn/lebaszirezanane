"use client";

import React, { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { useApp } from "@/context/AppContext";
import type {
  UserPayload,
  OrderPayload,
  WishlistProduct,
  Address,
  NewAddress,
} from "@/lib/types";
import type { AccountTabId } from "./accountTabs";

interface AccountContextValue {
  user: UserPayload;
  orders: OrderPayload[];
  wishlistProducts: WishlistProduct[];
  activeTab: AccountTabId;
  setActiveTab: (tab: AccountTabId) => void;
  loading: boolean;
  addresses: Address[];
  profileName: string;
  setProfileName: (v: string) => void;
  showAddForm: boolean;
  setShowAddForm: (v: boolean) => void;
  newAddr: NewAddress;
  setNewAddress: (v: NewAddress) => void;
  /** Address currently being edited, or null when adding a new one. */
  editingAddressId: string | null;
  /** Opens the shared form pre-filled with an existing address. */
  startEditAddress: (address: Address) => void;
  /** Opens the shared form empty, for a brand-new address. */
  startAddAddress: () => void;
  /** Closes the form and clears any edit target. */
  cancelAddressForm: () => void;
  showNotification: (msg: string, isSuccess?: boolean) => void;
  handleUpdateProfile: (e: React.FormEvent) => Promise<void>;
  /** Creates or updates depending on `editingAddressId`. */
  handleSaveAddress: (e: React.FormEvent) => Promise<void>;
  handleDeleteAddress: (addressId: string) => Promise<void>;
  handleLogout: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({
  user,
  orders,
  wishlistProducts,
  children,
}: {
  user: UserPayload;
  orders: OrderPayload[];
  wishlistProducts: WishlistProduct[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const { clearCommerceForLogout } = useApp();
  const [activeTab, setActiveTab] = useState<AccountTabId>("dashboard"); // dashboard, orders, addresses, wishlist, edit-profile
  const [loading, setLoading] = useState(false);

  // Saved addresses list from state
  const [addresses, setAddresses] = useState<Address[]>(() => {
    try {
      return JSON.parse(user.addresses || "[]") as Address[];
    } catch {
      return [];
    }
  });

  // Profile Edit Form State
  const [profileName, setProfileName] = useState(user.name || "");

  // Address form state — shared by "add" and "edit" so there is exactly one
  // form implementation and one source of truth for its values.
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [newAddr, setNewAddress] = useState<NewAddress>({
    title: "",
    receiver: "",
    phone: "",
    province: "تهران",
    city: "تهران",
    address: "",
    postalCode: "",
  });

  /**
   * Account feedback now flows through the project-wide Sonner toaster (the
   * same one the storefront, cart and admin already use) instead of a bespoke
   * fixed banner that overlapped the sticky header on mobile and was invisible
   * to screen readers.
   */
  const showNotification = (msg: string, isSuccess = true) => {
    if (isSuccess) toast.success(msg);
    else toast.error(msg);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/user/profile/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showNotification("نام شما با موفقیت بروزرسانی شد.");
        router.refresh();
      } else {
        showNotification(data.error || "خطا در بروزرسانی پروفایل", false);
      }
    } catch {
      showNotification("خطا در برقراری ارتباط با سرور", false);
    } finally {
      setLoading(false);
    }
  };

  const EMPTY_ADDRESS: NewAddress = {
    title: "",
    receiver: "",
    phone: "",
    province: "تهران",
    city: "تهران",
    address: "",
    postalCode: "",
  };

  const startAddAddress = () => {
    setEditingAddressId(null);
    setNewAddress(EMPTY_ADDRESS);
    setShowAddForm(true);
  };

  /** Pre-fills the shared form with an existing address for in-place editing. */
  const startEditAddress = (address: Address) => {
    setEditingAddressId(address.id);
    setNewAddress({
      title: address.title,
      receiver: address.receiver,
      phone: address.phone,
      province: address.province,
      city: address.city,
      address: address.address,
      postalCode: address.postalCode,
    });
    setShowAddForm(true);
  };

  const cancelAddressForm = () => {
    setShowAddForm(false);
    setEditingAddressId(null);
    setNewAddress(EMPTY_ADDRESS);
  };

  /**
   * One submit handler for both modes. Editing POSTs to the update route with
   * the existing id, so the record is rewritten in place — no delete + create,
   * no duplicate, and the address keeps its position in the list.
   */
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const isEditing = editingAddressId !== null;
    const endpoint = isEditing ? "/api/user/addresses/update" : "/api/user/addresses";
    const payload = isEditing ? { ...newAddr, addressId: editingAddressId } : newAddr;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setAddresses(data.addresses);
        cancelAddressForm();
        showNotification(
          isEditing ? "آدرس با موفقیت به‌روزرسانی شد." : "آدرس جدید با موفقیت اضافه شد.",
        );
      } else {
        showNotification(
          data.error || (isEditing ? "خطا در به‌روزرسانی آدرس" : "خطا در ثبت آدرس جدید"),
          false,
        );
      }
    } catch {
      showNotification("خطا در برقراری ارتباط با سرور", false);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    await confirm({
      title: "حذف آدرس",
      description: "آیا از حذف این آدرس مطمئن هستید؟",
      confirmText: "حذف",
      cancelText: "انصراف",
      variant: "danger",
      onConfirm: async () => {
        setLoading(true);

        try {
          const res = await fetch("/api/user/addresses/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ addressId }),
          });

          const data = await res.json();
          if (res.ok && data.success) {
            setAddresses(data.addresses);
            showNotification("آدرس مورد نظر با موفقیت حذف شد.");
          } else {
            showNotification(data.error || "خطا در حذف آدرس", false);
          }
        } catch {
          showNotification("خطا در ارتباط با سرور", false);
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const handleLogout = async () => {
    // Mirror the header: clear account-bound cart, checkout, discount and
    // wishlist browser state before ending the session.
    clearCommerceForLogout();
    await signOut({ redirect: true, callbackUrl: "/" });
  };

  return (
    <AccountContext.Provider
      value={{
        user,
        orders,
        wishlistProducts,
        activeTab,
        setActiveTab,
        loading,
        addresses,
        profileName,
        setProfileName,
        showAddForm,
        setShowAddForm,
        newAddr,
        setNewAddress,
        editingAddressId,
        startEditAddress,
        startAddAddress,
        cancelAddressForm,
        showNotification,
        handleUpdateProfile,
        handleSaveAddress,
        handleDeleteAddress,
        handleLogout,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error("useAccount must be used within an AccountProvider");
  }
  return ctx;
}
