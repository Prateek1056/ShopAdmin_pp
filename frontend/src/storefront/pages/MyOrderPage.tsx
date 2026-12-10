import { useNavigate } from "react-router-dom";
import { useMyOrders } from "../../features/orders/useOrders";

import {
  Alert,
  Button,
  Card,
  Empty,
  Image,
  Spin,
  Tag,
  Typography,
} from "antd";

import type { OrderStatus } from "../../features/orders/orders.types";

const { Title, Text } = Typography;

const statusColors: Record<OrderStatus, string> = {
  Pending: "gold",
  Confirmed: "blue",
  Processing: "processing",
  Shipped: "cyan",
  Delivered: "success",
  Cancelled: "error",
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

export default function MyOrdersPage() {
  const navigate = useNavigate();

  const {
    data: orders = [],
    isPending,
    isError,
    error,
  } = useMyOrders();

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Title level={2}>My Orders</Title>
            <Text type="secondary">
              Track your purchases and order status.
            </Text>
          </div>

          <Button onClick={() => navigate("/")}>
            Continue shopping
          </Button>
        </div>

        {isPending && (
          <div className="flex justify-center py-20">
            <Spin size="large" />
          </div>
        )}

        {isError && (
          <Alert
            type="error"
            showIcon
            message="Unable to load your orders"
            description={
              error instanceof Error
                ? error.message
                : "Please try again."
            }
          />
        )}

        {!isPending && !isError && orders.length === 0 && (
          <Card>
            <Empty description="You haven't placed any orders yet.">
              <Button type="primary" onClick={() => navigate("/")}>
                Explore products
              </Button>
            </Empty>
          </Card>
        )}

        {!isPending &&
          !isError &&
          orders.map((order) => (
            <Card key={order.id} className="mb-4">
              <div className="flex flex-col gap-5 sm:flex-row">
                <Image
                  src={order.productImageUrl}
                  alt={order.productName}
                  width={120}
                  height={120}
                  className="rounded-lg object-contain"
                  fallback=""
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Title level={5} className="mb-1">
                        {order.productName}
                      </Title>

                      <Text type="secondary">
                        Order ID: {order.id}
                      </Text>
                    </div>

                    <Tag color={statusColors[order.status]}>
                      {order.status}
                    </Tag>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div>
                      <Text type="secondary" className="block text-xs">
                        Quantity
                      </Text>
                      <Text strong>{order.quantity}</Text>
                    </div>

                    <div>
                      <Text type="secondary" className="block text-xs">
                        Unit price
                      </Text>
                      <Text strong>
                        {formatPrice(order.unitPrice)}
                      </Text>
                    </div>

                    <div>
                      <Text type="secondary" className="block text-xs">
                        Total
                      </Text>
                      <Text strong>
                        {formatPrice(order.totalAmount)}
                      </Text>
                    </div>
                  </div>

                  <div className="mt-4 border-t pt-3">
                    <Text type="secondary" className="text-xs">
                      Ordered on{" "}
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </Text>
                  </div>
                </div>
              </div>
            </Card>
          ))}
      </div>
    </main>
  );
}