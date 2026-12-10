import { useMemo, useState } from "react";

import {
  Alert,
  Button,
  Card,
  Empty,
  Image,
  Input,
  Spin,
  Tag,
  Typography,
  message,
  theme,
} from "antd";

import {
  PictureOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

import { useProducts } from "../../features/products/useProducts";

import type { Product } from "../../features/products/products.types";

const { Title, Text } = Typography;

function UserProducts() {
  const [searchText, setSearchText] = useState("");
  const { token } = theme.useToken();

  const { data: products = [], isLoading, isError, error } = useProducts();

  // Show only active products to customers.
  const activeProducts = useMemo(
    () => products.filter((product) => product.isActive),
    [products],
  );

  // Search products by name, description or category.
  const filteredProducts = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    if (!search) return activeProducts;

    return activeProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search),
    );
  }, [activeProducts, searchText]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleAddToCart = (product: Product) => {
    message.info(`${product.name}: Cart functionality is coming next.`);
  };

  const handleBuyNow = (product: Product) => {
    message.info(`${product.name}: Checkout functionality is coming next.`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        message="Unable to load products"
        description={
          error instanceof Error
            ? error.message
            : "Something went wrong while loading products."
        }
      />
    );
  }

  return (
    <div className="px-2 py-1 md:px-3 md:py-2 space-y-5">
      {/* Page Header */}
      <div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b"
        style={{ borderColor: token.colorBorderSecondary }}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Title level={3} className="mb-0! font-semibold! tracking-tight!">
              Products
            </Title>
            <Tag className="m-0! rounded-full! px-2.5! text-xs! font-medium!">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "item" : "items"}
            </Tag>
          </div>

          <Text type="secondary" className="text-sm! mt-0.5 block">
            Browse available products and place an order.
          </Text>
        </div>

        <Input
          allowClear
          placeholder="Search by name, category..."
          prefix={<SearchOutlined className="opacity-50" />}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          className="w-full! sm:w-72! md:w-80! h-10! rounded-lg!"
        />
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div
          className="rounded-xl border py-14 flex items-center justify-center"
          style={{
            backgroundColor: token.colorBgContainer,
            borderColor: token.colorBorderSecondary,
          }}
        >
          <Empty
            description={
              searchText
                ? "No products found matching your search."
                : "No products are available right now."
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => {
            const isOutOfStock = product.stockQuantity <= 0;

            return (
              <Card
                key={product.id}
                hoverable
                className="w-full h-full flex flex-col overflow-hidden rounded-xl! transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md!"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  backgroundColor: token.colorBgContainer,
                  borderColor: token.colorBorderSecondary,
                  boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
                }}
                styles={{
                  body: {
                    padding: 14,
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                  },
                }}
                cover={
                  <div
                    className="h-44 w-full p-4 overflow-hidden border-b"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: token.colorFillAlter,
                      borderColor: token.colorBorderSecondary,
                    }}
                  >
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={product.name}
                        preview
                        styles={{
                          root: {
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          },
                          image: {
                            width: "100%",
                            height: "100%",
                            maxWidth: "100%",
                            maxHeight: "100%",
                            objectFit: "contain",
                            objectPosition: "center",
                            display: "block",
                          },
                        }}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1.5 opacity-45">
                        <PictureOutlined style={{ fontSize: 28 }} />
                        <Text type="secondary" className="text-xs!">
                          No image
                        </Text>
                      </div>
                    )}
                  </div>
                }
              >
                <div className="flex flex-col flex-1">
                  {/* Category and Availability */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <Tag
                      color="blue"
                      className="m-0! rounded-md! text-[11px]! font-medium! max-w-[55%] truncate"
                    >
                      {product.category}
                    </Tag>

                    {isOutOfStock ? (
                      <Tag
                        color="red"
                        className="m-0! rounded-md! text-[11px]! font-medium! shrink-0"
                      >
                        Out of Stock
                      </Tag>
                    ) : product.stockQuantity < 5 ? (
                      <Tag
                        color="orange"
                        className="m-0! rounded-md! text-[11px]! font-medium! shrink-0"
                      >
                        Only {product.stockQuantity} left
                      </Tag>
                    ) : (
                      <Tag
                        color="success"
                        className="m-0! rounded-md! text-[11px]! font-medium! shrink-0"
                      >
                        Available
                      </Tag>
                    )}
                  </div>

                  {/* Product Title & Short Description */}
                  <Title
                    level={5}
                    title={product.name}
                    className="mb-1! text-[15px]! font-semibold! leading-snug! truncate"
                  >
                    {product.name}
                  </Title>

                  <p
                    title={product.description || undefined}
                    className="text-[13px] leading-[1.45] line-clamp-2 min-h-[2.375rem] mb-3"
                    style={{ color: token.colorTextSecondary }}
                  >
                    {product.description || "No description available."}
                  </p>

                  {/* Price & Actions pinned to bottom */}
                  <div className="mt-auto pt-2.5 border-t" style={{ borderColor: token.colorBorderSecondary }}>
                    <div className="flex items-baseline justify-between mb-3">
                      <Text
                        strong
                        className="text-lg! font-bold! tracking-tight!"
                        style={{ color: token.colorText }}
                      >
                        {formatPrice(product.price)}
                      </Text>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        icon={<ShoppingCartOutlined />}
                        disabled={isOutOfStock}
                        onClick={() => handleAddToCart(product)}
                        className="flex-1 min-w-[96px] h-9! rounded-lg! px-2! text-xs! font-medium! transition-all duration-150"
                      >
                        Add to Cart
                      </Button>

                      <Button
                        type="primary"
                        icon={<ThunderboltOutlined />}
                        disabled={isOutOfStock}
                        onClick={() => handleBuyNow(product)}
                        className="flex-1 min-w-[84px] h-9! rounded-lg! px-2! text-xs! font-medium! transition-all duration-150"
                      >
                        Buy Now
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default UserProducts;
