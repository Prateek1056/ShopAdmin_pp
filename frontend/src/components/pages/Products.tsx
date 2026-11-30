
import {
  Alert,
  Drawer,
  Image,
  Input,
  Spin,
  Table,
  Space,
  Select,
  Flex,
  Card,
  Tag,
  Typography,
} from "antd";

import { SearchOutlined } from "@ant-design/icons";

import { useState } from "react";

import type { TableProps } from "antd";

import { useProducts } from "../../features/products/useProducts";
import type { Product } from "../../features/products/products.types";

function Products() {
  const {
    data: products,
    isPending,
    isError,
    error,
  } = useProducts();

  const [search , setSearch] = useState("");
  const [categoryFilter , setCategoryFilter] = useState<string | "all">("all");

  const columns: TableProps<Product>["columns"] = [
    {
      title: "Image",
      dataIndex: "imageUrl",
      key: "imageUrl",
      render: (imageUrl: string) =>
        imageUrl ? (
          <Image
            src={imageUrl}
            alt="Product"
            width={70}
            height={50}
            style={{ objectFit: "cover" }}
          />
        ) : (
          "No Image"
        ),
    },
    {
      title: "Product",
      dataIndex: "name",
      key: "name",
      render: (_: string, record: Product) => (
        <>
          <Typography.Text strong>
            {record.name}
          </Typography.Text>

          <br />

          <Typography.Text type="secondary">
            {record.description}
          </Typography.Text>
        </>
      ),
    },
    {
      title: "Category",
      dataIndex: "category",
      key: "category",
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price: number) => `₹${price.toLocaleString("en-IN")}`,
    },
    {
      title: "Stock",
      dataIndex: "stockQuantity",
      key: "stockQuantity",
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (isActive: boolean) => (
        <Tag color={isActive ? "success" : "default"}>
          {isActive ? "Active" : "Inactive"}
        </Tag>
      ),
    },
  ];

  if (isPending) {
    return <Spin />;
  }

  if (isError) {
    return (
      <Alert
        type="error"
        message={
          error instanceof Error
            ? error.message
            : "Failed to fetch products"
        }
      />
    );
  }

  return (
    <Flex>
      <Card>
        <Flex>
          <Space> 
            <Input
              placeholder="Search Products"
              prefix={<SearchOutlined />}
              allowClear
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 200 }}
            />
            <Select/>
            <select/>
          </Space>
          <button>Add New Product</button>
        </Flex>
      </Card>
      <Card></Card>
      <Drawer></Drawer>
    </Flex>
    );
}

export default Products;