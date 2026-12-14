import { useMemo, useState } from "react";

import {
  Alert,
  Button,
  Card,
  Empty,
  Image,
  Input,
  Select,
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
import BuyNowDrawer from "./BuyNowDrawer";

const { Title, Text } = Typography;

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Electronics", value: "Electronics" },
  { label: "Home Decor", value: "Home Decor" },
  { label: "Apparel", value: "Apparel" },
  { label: "Accessories", value: "Accessories" },
];

const STATUS_OPTIONS = [
  { label: "All Status", value: "all" },
  { label: "Available", value: "available" },
  { label: "Out of Stock", value: "out_of_stock" },
];

function UserProducts() {
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [buyNowProduct, setBuyNowProduct] = useState<Product | null>(null);
  const { token } = theme.useToken();

  const { data: products = [], isLoading, isError, error } = useProducts();

  // Show only active products to customers.
  const activeProducts = useMemo(
    () => products.filter((product) => product.isActive),
    [products],
  );

  // Filter products dynamically by search text, category, and stock status.
  const filteredProducts = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    return activeProducts.filter((product) => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search);

      const matchesCategory =
        selectedCategory === "all" ||
        product.category.trim().toLowerCase() ===
          selectedCategory.toLowerCase();

      const matchesStatus =
        selectedStatus === "all" ||
        (selectedStatus === "available"
          ? product.stockQuantity > 0
          : product.stockQuantity <= 0);

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [activeProducts, searchText, selectedCategory, selectedStatus]);

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    selectedCategory !== "all" ||
    selectedStatus !== "all";

  const handleResetFilters = () => {
    setSearchText("");
    setSelectedCategory("all");
    setSelectedStatus("all");
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleAddToCart = (product: Product) => {
    if (product.stockQuantity <= 0) return;

    setAddingProductId(product.id);
    try {
      message.info(`${product.name}: Cart functionality is coming next.`);
    } finally {
      setAddingProductId(null);
    }
  };

  const handleBuyNow = (product: Product) => {
    if (product.stockQuantity <= 0) return;
    setBuyNowProduct(product);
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
    <div className="flex flex-col h-[calc(100vh-112px)] min-h-0 gap-3.5">
      {/* Fixed Top Filter Section */}
      <div className="shrink-0">
        {/* Horizontal Filter Toolbar */}
        <Card
          className="rounded-xl!"
          style={{
            backgroundColor: token.colorBgContainer,
            borderColor: token.colorBorderSecondary,
            boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
          }}
          styles={{ body: { padding: 12 } }}
        >
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <Input
              allowClear
              placeholder="Search products by name or category..."
              prefix={<SearchOutlined className="opacity-50" />}
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              className="w-full! md:flex-1! md:max-w-md! h-9! rounded-lg!"
            />

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 md:ml-auto">
              <Select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={CATEGORY_OPTIONS}
                className="w-full! sm:w-44! h-9!"
              />

              <Select
                aria-label="Filter by product status"
                value={selectedStatus}
                onChange={setSelectedStatus}
                options={STATUS_OPTIONS}
                className="w-full! sm:w-40! h-9!"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Independent Vertically Scrollable Products Area */}
      <div className="user-products-scroll flex-1 min-h-0 overflow-y-auto pr-1 pb-2">
        {filteredProducts.length === 0 ? (
          <div
            className="rounded-xl border py-14 flex flex-col items-center justify-center gap-3"
            style={{
              backgroundColor: token.colorBgContainer,
              borderColor: token.colorBorderSecondary,
            }}
          >
            <Empty
              description={
                hasActiveFilters
                  ? "No products match your selected filters."
                  : "No products are available right now."
              }
            />
            {hasActiveFilters && (
              <Button size="small" onClick={handleResetFilters}>
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => {
              const isOutOfStock = product.stockQuantity <= 0;

              return (
                <Card
                  key={product.id}
                  hoverable
                  className="w-full h-full overflow-hidden rounded-xl! transition-shadow duration-200 hover:shadow-md!"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: token.colorBgContainer,
                    borderColor: token.colorBorderSecondary,
                    boxShadow: "0 1px 2px rgba(15, 23, 42, 0.04)",
                  }}
                  styles={{
                    body: {
                      padding: 12,
                      display: "flex",
                      flexDirection: "column",
                      flex: 1,
                    },
                  }}
                  cover={
                    <div
                      className="relative h-40 w-full p-3 overflow-hidden border-b"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: token.colorFillAlter,
                        borderColor: token.colorBorderSecondary,
                      }}
                    >
                      {/* Top-left Availability Badge */}
                      <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
                        {isOutOfStock ? (
                          <Tag
                            color="error"
                            className="m-0! rounded-md! text-[11px]! font-medium!"
                          >
                            Out of Stock
                          </Tag>
                        ) : (
                          <Tag
                            color="success"
                            className="m-0! rounded-md! text-[11px]! font-medium!"
                          >
                            Available
                          </Tag>
                        )}
                      </div>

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
                        <div className="flex flex-col items-center justify-center gap-1 opacity-45">
                          <PictureOutlined style={{ fontSize: 26 }} />
                          <Text type="secondary" className="text-xs!">
                            No image
                          </Text>
                        </div>
                      )}
                    </div>
                  }
                >
                  <div className="flex flex-col flex-1">
                    {/* Category Badge */}
                    <div className="mb-1.5">
                      <Tag
                        color="blue"
                        className="m-0! rounded-md! text-[11px]! font-medium! max-w-full truncate"
                      >
                        {product.category}
                      </Tag>
                    </div>

                    {/* Product Name */}
                    <Title
                      level={5}
                      title={product.name}
                      className="mb-1! text-[14px]! font-semibold! leading-snug! truncate"
                    >
                      {product.name}
                    </Title>

                    {/* Short Description (2 lines max) */}
                    <p
                      title={product.description || undefined}
                      className="text-xs leading-[1.45] line-clamp-2 min-h-[2.175rem] mb-2.5"
                      style={{ color: token.colorTextSecondary }}
                    >
                      {product.description || "No description available."}
                    </p>

                    {/* Price, Stock & Add to Cart Button pinned to bottom */}
                    <div
                      className="mt-auto pt-2.5 border-t"
                      style={{ borderColor: token.colorBorderSecondary }}
                    >
                      <div className="mb-2.5">
                        <Text
                          strong
                          className="text-base! font-bold! tracking-tight! block leading-tight"
                          style={{ color: token.colorText }}
                        >
                          {formatPrice(product.price)}
                        </Text>
                        <Text
                          type={isOutOfStock ? "danger" : "secondary"}
                          className="text-xs! block mt-0.5"
                        >
                          {isOutOfStock
                            ? "Out of stock"
                            : `${product.stockQuantity} in stock`}
                        </Text>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          icon={<ShoppingCartOutlined />}
                          loading={addingProductId === product.id}
                          disabled={isOutOfStock}
                          onClick={() => handleAddToCart(product)}
                          className="flex-1 min-w-[96px] h-9! rounded-lg! px-2! text-xs! font-medium!"
                        >
                          Add to Cart
                        </Button>

                        <Button
                          type="primary"
                          icon={<ThunderboltOutlined />}
                          disabled={isOutOfStock}
                          onClick={() => handleBuyNow(product)}
                          className="flex-1 min-w-[84px] h-9! rounded-lg! px-2! text-xs! font-medium!"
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

      {/* Buy Now Drawer & Order Confirmation Modal */}
      <BuyNowDrawer
        open={Boolean(buyNowProduct)}
        product={buyNowProduct}
        onClose={() => setBuyNowProduct(null)}
      />
    </div>
  );
}

export default UserProducts;
