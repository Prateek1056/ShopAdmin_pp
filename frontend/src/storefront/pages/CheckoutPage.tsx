import { useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import {
  Alert,
  Button,
  Card,
  Form,
  Input,
  InputNumber,
  Spin,
  Typography,
  message,
} from "antd";

import { productByIdQueryOptions } from "../../features/products/products.queries";
import { useCreateOrder } from "../../features/orders/useOrders";
import { useAuth } from "../../features/auth/useAuth";

import type { CreateOrderRequest } from "../../features/orders/orders.types";

const { Title, Text } = Typography;

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

export default function CheckoutPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");

  const { user } = useAuth();
  const [form] = Form.useForm<CreateOrderRequest>();

  const createOrderMutation = useCreateOrder();

  const {
    data: product,
    isPending,
    isError,
  } = useQuery(productByIdQueryOptions(productId ?? ""));

  const quantity = Form.useWatch("quantity", form) ?? 1;

  const totalAmount = useMemo(
    () => (product?.price ?? 0) * quantity,
    [product?.price, quantity],
  );

  const handleSubmit = async (values: CreateOrderRequest) => {
    if (!product) {
      message.error("Product not found.");
      return;
    }

    try {
      await createOrderMutation.mutateAsync({
        ...values,
        productId: product.id,
        quantity: Number(values.quantity),
      });

      message.success("Your order has been placed successfully.");

      navigate("/my-orders", { replace: true });
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Unable to place your order.",
      );
    }
  };

  if (!productId) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <Alert
          type="error"
          message="Product not selected"
          description="Please return to the storefront and select a product."
          showIcon
        />
        <Button className="mt-4" onClick={() => navigate("/")}>
          Back to products
        </Button>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <Alert
          type="error"
          message="Unable to load product"
          showIcon
        />
      </div>
    );
  }

  if (!product.isActive || product.stockQuantity <= 0) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <Alert
          type="warning"
          message="This product is currently unavailable."
          showIcon
        />
        <Button className="mt-4" onClick={() => navigate("/")}>
          Back to products
        </Button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <Button type="link" onClick={() => navigate("/")}>
          ← Continue shopping
        </Button>

        <Title level={2} className="mt-4">
          Checkout
        </Title>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <Title level={4}>Delivery information</Title>

            <Form
              form={form}
              layout="vertical"
              initialValues={{
                quantity: 1,
                customerName: user?.userName ?? "",
                email: user?.email ?? "",
                phone: user?.phone ?? "",
                addressLine1: "",
                addressLine2: "",
                city: "",
                district: "",
                state: "",
                country: "India",
                pinCode: "",
              }}
              onFinish={handleSubmit}
            >
              <Form.Item
                label="Customer name"
                name="customerName"
                rules={[
                  { required: true, message: "Enter customer name." },
                  { max: 100, message: "Maximum 100 characters." },
                ]}
              >
                <Input placeholder="Enter your full name" />
              </Form.Item>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Form.Item
                  label="Email"
                  name="email"
                  rules={[
                    { required: true, message: "Enter email." },
                    { type: "email", message: "Enter a valid email." },
                  ]}
                >
                  <Input placeholder="your@email.com" />
                </Form.Item>

                <Form.Item
                  label="Phone"
                  name="phone"
                  rules={[
                    { required: true, message: "Enter phone number." },
                  ]}
                >
                  <Input placeholder="Phone number" />
                </Form.Item>
              </div>

              <Form.Item
                label="Address line 1"
                name="addressLine1"
                rules={[{ required: true, message: "Enter your address." }]}
              >
                <Input placeholder="House number, street, area" />
              </Form.Item>

              <Form.Item
                label="Address line 2"
                name="addressLine2"
              >
                <Input placeholder="Landmark (optional)" />
              </Form.Item>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Form.Item
                  label="City"
                  name="city"
                  rules={[{ required: true, message: "Enter city." }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  label="District"
                  name="district"
                  rules={[{ required: true, message: "Enter district." }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  label="State"
                  name="state"
                  rules={[{ required: true, message: "Enter state." }]}
                >
                  <Input />
                </Form.Item>

                <Form.Item
                  label="Country"
                  name="country"
                  rules={[{ required: true, message: "Enter country." }]}
                >
                  <Input />
                </Form.Item>
              </div>

              <Form.Item
                label="PIN code"
                name="pinCode"
                rules={[
                  { required: true, message: "Enter PIN code." },
                  {
                    min: 4,
                    max: 10,
                    message: "PIN code must be 4 to 10 characters.",
                  },
                ]}
              >
                <Input />
              </Form.Item>

              <Form.Item
                label="Quantity"
                name="quantity"
                rules={[{ required: true, message: "Select quantity." }]}
              >
                <InputNumber
                  min={1}
                  max={Math.min(product.stockQuantity, 10000)}
                  className="w-full"
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={createOrderMutation.isPending}
              >
                Place Order · {formatPrice(totalAmount)}
              </Button>
            </Form>
          </Card>

          <Card className="h-fit">
            <Title level={4}>Order summary</Title>

            <img
              src={product.imageUrl}
              alt={product.name}
              className="mb-4 h-48 w-full rounded-lg object-contain"
            />

            <Text strong>{product.name}</Text>

            <div className="mt-3 flex justify-between">
              <Text type="secondary">Price</Text>
              <Text>{formatPrice(product.price)}</Text>
            </div>

            <div className="mt-2 flex justify-between">
              <Text type="secondary">Quantity</Text>
              <Text>{quantity}</Text>
            </div>

            <div className="my-4 border-t pt-4">
              <div className="flex justify-between">
                <Text strong>Total</Text>
                <Text strong className="text-lg">
                  {formatPrice(totalAmount)}
                </Text>
              </div>
            </div>

            <Text type="secondary" className="text-xs">
              Payment is not collected on this page.
            </Text>
          </Card>
        </div>
      </div>
    </main>
  );
}