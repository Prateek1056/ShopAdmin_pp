import { useEffect, useState } from "react";

import {
  Button,
  Descriptions,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Tag,
  Typography,
  message,
  theme,
} from "antd";

import {
  CheckCircleOutlined,
  PictureOutlined,
} from "@ant-design/icons";

import { useAuth } from "../../features/auth/useAuth";
import type {
  AddressModel,
  CurrentUserDto,
} from "../../features/auth/auth.types";
import { useCreateOrder } from "../../features/orders/useOrders";
import type { CreateOrderRequest } from "../../features/orders/orders.types";
import type { Product } from "../../features/products/products.types";
import { ApiError } from "../../types/api.type";

const { Text } = Typography;

const INDIAN_PHONE_REGEX = /^(?:\+91|0)?[6-9]\d{9}$/;
const INDIAN_PIN_REGEX = /^[1-9]\d{5}$/;

type UserWithAddress = CurrentUserDto & {
  address?: AddressModel & { district?: string };
};

export interface BuyNowFormValues {
  customerName: string;
  email: string;
  phone: string;
  addressLine1: string;
  city: string;
  state: string;
  pinCode: string;
  quantity: number;
}

interface BuyNowDrawerProps {
  open: boolean;
  product: Product | null;
  onClose: () => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

function BuyNowDrawer({ open, product, onClose }: BuyNowDrawerProps) {
  const { token } = theme.useToken();
  const { user } = useAuth();
  const userWithAddress = user as UserWithAddress | null;
  const createOrderMutation = useCreateOrder();
  const [form] = Form.useForm<BuyNowFormValues>();

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState<BuyNowFormValues | null>(
    null,
  );

  const watchedQuantity = Form.useWatch("quantity", form) ?? 1;

  // Pre-fill available user profile information whenever the drawer opens.
  useEffect(() => {
    if (!open || !product) return;

    form.setFieldsValue({
      customerName: userWithAddress?.userName ?? "",
      email: userWithAddress?.email ?? "",
      phone: userWithAddress?.phone ?? "",
      addressLine1: userWithAddress?.address?.addressLine1 ?? "",
      city: userWithAddress?.address?.city ?? "",
      state: userWithAddress?.address?.state ?? "",
      pinCode: userWithAddress?.address?.pinCode ?? "",
      quantity: 1,
    });
  }, [open, product, userWithAddress, form]);

  const handleDrawerClose = () => {
    if (createOrderMutation.isPending) return;
    setIsConfirmOpen(false);
    setPendingValues(null);
    form.resetFields();
    onClose();
  };

  const handleContinue = async () => {
    try {
      const values = await form.validateFields();
      setPendingValues(values);
      setIsConfirmOpen(true);
    } catch {
      // Ant Design Form displays field-level validation messages inline.
    }
  };

  const handleConfirmCancel = () => {
    if (createOrderMutation.isPending) return;
    setIsConfirmOpen(false);
  };

  const handleConfirmOrder = async () => {
    if (!product || !pendingValues) return;

    const payload: CreateOrderRequest = {
      productId: product.id,
      quantity: pendingValues.quantity,
      customerName: pendingValues.customerName.trim(),
      email: pendingValues.email.trim(),
      phone: pendingValues.phone.trim(),
      addressLine1: pendingValues.addressLine1.trim(),
      addressLine2: userWithAddress?.address?.addressLine2?.trim() ?? "",
      city: pendingValues.city.trim(),
      district:
        userWithAddress?.address?.district?.trim() ||
        pendingValues.city.trim(),
      state: pendingValues.state.trim(),
      country: userWithAddress?.address?.country?.trim() || "India",
      pinCode: pendingValues.pinCode.trim(),
    };

    try {
      await createOrderMutation.mutateAsync(payload);

      message.success("Order placed successfully!");
      setIsConfirmOpen(false);
      setPendingValues(null);
      form.resetFields();
      onClose();
    } catch (err) {
      let errorMsg = "Unable to place order. Please try again.";
      if (err instanceof ApiError) {
        errorMsg =
          err.errors?.[0]?.message ||
          (err.message && err.message !== "Request failed"
            ? err.message
            : errorMsg);
      } else if (err instanceof Error && err.message) {
        errorMsg = err.message;
      }

      message.error(errorMsg);
    }
  };

  const totalAmount = product
    ? product.price * (pendingValues?.quantity ?? watchedQuantity)
    : 0;

  return (
    <>
      <Drawer
        open={open}
        placement="right"
        size="default"
        styles={{
          wrapper: { width: "min(460px, 100vw)" },
          body: { paddingTop: 16, paddingBottom: 20 },
        }}
        closable={!createOrderMutation.isPending}
        maskClosable={!createOrderMutation.isPending}
        onClose={handleDrawerClose}
        title={
          <div>
            <div className="text-base font-semibold leading-tight">
              Complete Your Order
            </div>
            <div
              className="text-xs font-normal mt-0.5"
              style={{ color: token.colorTextSecondary }}
            >
              Please provide your delivery details.
            </div>
          </div>
        }
        footer={
          <div className="flex items-center justify-end gap-2.5 py-1">
            <Button
              disabled={createOrderMutation.isPending}
              onClick={handleDrawerClose}
            >
              Cancel
            </Button>

            <Button
              type="primary"
              disabled={!product || product.stockQuantity <= 0}
              onClick={handleContinue}
            >
              Continue
            </Button>
          </div>
        }
      >
        {product && (
          <div className="space-y-4">
            {/* Selected Product Summary */}
            <div
              className="flex items-center gap-3.5 rounded-xl border p-3"
              style={{
                backgroundColor: token.colorFillAlter,
                borderColor: token.colorBorderSecondary,
              }}
            >
              <div
                className="h-16 w-16 shrink-0 rounded-lg border p-1.5 flex items-center justify-center overflow-hidden"
                style={{
                  backgroundColor: token.colorBgContainer,
                  borderColor: token.colorBorderSecondary,
                }}
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="h-full w-full object-contain object-center"
                  />
                ) : (
                  <PictureOutlined
                    className="opacity-40"
                    style={{ fontSize: 22 }}
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <Tag
                    color="blue"
                    className="m-0! rounded-md! text-[11px]! font-medium!"
                  >
                    {product.category}
                  </Tag>
                  <Text type="secondary" className="text-xs! shrink-0">
                    {product.stockQuantity} in stock
                  </Text>
                </div>

                <div
                  title={product.name}
                  className="text-sm font-semibold truncate"
                  style={{ color: token.colorText }}
                >
                  {product.name}
                </div>

                <div
                  className="text-sm font-bold mt-0.5"
                  style={{ color: token.colorPrimary }}
                >
                  {formatPrice(product.price)}
                </div>
              </div>
            </div>

            {/* Customer Details Form */}
            <Form
              form={form}
              layout="vertical"
              requiredMark="optional"
              initialValues={{ quantity: 1 }}
            >
              <Form.Item
                label="Full Name"
                name="customerName"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Please enter your full name.",
                  },
                  {
                    min: 2,
                    message: "Full name must be at least 2 characters.",
                  },
                  {
                    max: 100,
                    message: "Full name cannot exceed 100 characters.",
                  },
                ]}
              >
                <Input placeholder="Enter your full name" />
              </Form.Item>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Form.Item
                  label="Email Address"
                  name="email"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please enter your email address.",
                    },
                    {
                      type: "email",
                      message: "Please enter a valid email address.",
                    },
                  ]}
                >
                  <Input placeholder="you@example.com" />
                </Form.Item>

                <Form.Item
                  label="Phone Number"
                  name="phone"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please enter your phone number.",
                    },
                    {
                      validator: (_, value: string) => {
                        if (!value || !value.trim()) return Promise.resolve();
                        const normalized = value.replace(/[\s-]/g, "");
                        if (INDIAN_PHONE_REGEX.test(normalized)) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error(
                            "Enter a valid 10-digit Indian mobile number.",
                          ),
                        );
                      },
                    },
                  ]}
                >
                  <Input placeholder="e.g. 9876543210" maxLength={15} />
                </Form.Item>
              </div>

              <Form.Item
                label="Delivery Address"
                name="addressLine1"
                rules={[
                  {
                    required: true,
                    whitespace: true,
                    message: "Please enter your delivery address.",
                  },
                  {
                    min: 5,
                    message: "Please enter a complete delivery address.",
                  },
                ]}
              >
                <Input.TextArea
                  rows={2}
                  placeholder="House/Flat No., Building, Street, Area"
                />
              </Form.Item>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Form.Item
                  label="City"
                  name="city"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please enter your city.",
                    },
                  ]}
                >
                  <Input placeholder="Enter city" />
                </Form.Item>

                <Form.Item
                  label="State"
                  name="state"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please enter your state.",
                    },
                  ]}
                >
                  <Input placeholder="Enter state" />
                </Form.Item>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                <Form.Item
                  label="PIN Code"
                  name="pinCode"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please enter your PIN code.",
                    },
                    {
                      pattern: INDIAN_PIN_REGEX,
                      message: "Enter a valid 6-digit PIN code.",
                    },
                  ]}
                >
                  <Input placeholder="6-digit PIN code" maxLength={6} />
                </Form.Item>

                <Form.Item
                  label="Quantity"
                  name="quantity"
                  rules={[
                    {
                      required: true,
                      message: "Please select quantity.",
                    },
                  ]}
                >
                  <InputNumber
                    min={1}
                    max={Math.min(product.stockQuantity, 10000)}
                    precision={0}
                    className="w-full!"
                  />
                </Form.Item>
              </div>

              {/* Live Order Total */}
              <div
                className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                style={{
                  backgroundColor: token.colorFillAlter,
                  borderColor: token.colorBorderSecondary,
                }}
              >
                <Text type="secondary" className="text-sm!">
                  Total Payable ({watchedQuantity}{" "}
                  {watchedQuantity === 1 ? "unit" : "units"})
                </Text>
                <Text
                  strong
                  className="text-base! font-bold!"
                  style={{ color: token.colorPrimary }}
                >
                  {formatPrice(product.price * watchedQuantity)}
                </Text>
              </div>
            </Form>
          </div>
        )}
      </Drawer>

      {/* Order Confirmation Modal */}
      <Modal
        open={isConfirmOpen}
        title="Confirm Your Order"
        centered
        closable={!createOrderMutation.isPending}
        maskClosable={!createOrderMutation.isPending}
        onCancel={handleConfirmCancel}
        footer={[
          <Button
            key="cancel"
            disabled={createOrderMutation.isPending}
            onClick={handleConfirmCancel}
          >
            Cancel
          </Button>,
          <Button
            key="confirm"
            type="primary"
            icon={<CheckCircleOutlined />}
            loading={createOrderMutation.isPending}
            onClick={handleConfirmOrder}
          >
            Confirm &amp; Place Order
          </Button>,
        ]}
      >
        {product && pendingValues && (
          <div className="space-y-3 pt-1">
            <Text className="block">
              Are you sure you want to purchase this product?
            </Text>

            <Descriptions
              bordered
              size="small"
              column={1}
              styles={{
                label: { width: 135, fontWeight: 500 },
              }}
            >
              <Descriptions.Item label="Product Name">
                {product.name}
              </Descriptions.Item>
              <Descriptions.Item label="Product Price">
                {formatPrice(product.price)}
                {pendingValues.quantity > 1
                  ? ` × ${pendingValues.quantity}`
                  : ""}
              </Descriptions.Item>
              <Descriptions.Item label="Customer Name">
                {pendingValues.customerName}
              </Descriptions.Item>
              <Descriptions.Item label="Delivery Address">
                {`${pendingValues.addressLine1}, ${pendingValues.city}, ${pendingValues.state} - ${pendingValues.pinCode}`}
              </Descriptions.Item>
              <Descriptions.Item label="Total Amount">
                <Text strong style={{ color: token.colorPrimary }}>
                  {formatPrice(totalAmount)}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Modal>
    </>
  );
}

export default BuyNowDrawer;
