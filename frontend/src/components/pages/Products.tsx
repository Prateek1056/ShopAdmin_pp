
import { useState } from "react";

import {
  Alert,
  Button,
  Card,
  Drawer,
  Form,
  Image,
  Input,
  InputNumber,
  message,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from "antd";

import {
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

import type { TableColumnsType } from "antd";

import {
  useProducts,
  useSaveProduct,
  useDeleteProduct,
} from "../../features/products/useProducts";

import type {
  Product,
  SaveProductRequestDto,
} from "../../features/products/products.types";

type ProductFormValues = {
  name: string;
  description: string;
  price: number;
  category: string;
  stockQuantity: number;
  imageUrl?: string;
  isActive: boolean;
};

function Products() {
  const [searchText, setSearchText] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    string | undefined
  >();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<
    string | null
  >(null);

  const [form] = Form.useForm<ProductFormValues>();

  // React Query hooks
  const saveProductMutation = useSaveProduct();
  const deleteProductMutation = useDeleteProduct();

  const {
    data: products = [],
    isLoading,
    isError,
    error,
  } = useProducts();

  // Get categories dynamically from products
  const categories = Array.from(
    new Set(products.map((product) => product.category).filter(Boolean))
  );

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const search = searchText.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === undefined ||
      product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Add or Update Product
  const handleSaveProduct = async (values: ProductFormValues) => {
    const productDetails: SaveProductRequestDto = {
      ...(editingProductId && { id: editingProductId }),
      name: values.name,
      description: values.description,
      price: values.price,
      category: values.category,
      stockQuantity: values.stockQuantity,
      imageUrl: values.imageUrl || "",
      isActive: values.isActive,
    };

    try {
      await saveProductMutation.mutateAsync(productDetails);

      message.success(
        editingProductId
          ? "Product updated successfully."
          : "Product created successfully."
      );

      handleDrawerClose();
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Failed to save product."
      );
    }
  };

  // Open Drawer for New Product
  const handleAddProduct = () => {
    setEditingProductId(null);
    form.resetFields();
    form.setFieldsValue({
      stockQuantity: 0,
      isActive: true,
    });
    setIsDrawerOpen(true);
  };

  // Open Drawer for Editing
  const handleEditProduct = (product: Product) => {
    setEditingProductId(product.id);

    form.setFieldsValue({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stockQuantity: product.stockQuantity,
      imageUrl: product.imageUrl,
      isActive: product.isActive,
    });

    setIsDrawerOpen(true);
  };

  // Delete Product
  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProductMutation.mutateAsync({ id });

      message.success("Product deleted successfully.");
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Failed to delete product."
      );
    }
  };

  // Close Drawer
  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingProductId(null);
    form.resetFields();
  };

  // Table Columns
  const columns: TableColumnsType<Product> = [
    {
      title: "Image",
      dataIndex: "imageUrl",
      key: "imageUrl",
      width: 100,
      render: (imageUrl: string) =>
        imageUrl ? (
          <Image
            src={imageUrl}
            alt="Product"
            width={55}
            height={50}
            style={{
              objectFit: "cover",
              borderRadius: 6,
            }}
          />
        ) : (
          <Typography.Text type="secondary">
            No Image
          </Typography.Text>
        ),
    },
    {
      title: "Product",
      dataIndex: "name",
      key: "name",
      render: (_: string, product: Product) => (
        <Space orientation="vertical" size={0}>
          <Typography.Text strong>
            {product.name}
          </Typography.Text>

          <Typography.Text
            type="secondary"
            ellipsis
            style={{ maxWidth: 220 }}
          >
            {product.description}
          </Typography.Text>
        </Space>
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
      render: (price: number) =>
        `₹${price.toLocaleString("en-IN")}`,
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
      render: (isActive: boolean) =>
        isActive ? (
          <Tag color="success">Active</Tag>
        ) : (
          <Tag color="error">Inactive</Tag>
        ),
    },
    {
      title: "Action",
      key: "action",
      width: 110,
      render: (_: unknown, product: Product) => (
        <Space size={4}>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditProduct(product)}
          />

          <Popconfirm
            title="Are you sure you want to delete this product?"
            description={`Product: ${product.name}`}
            okText="Yes"
            cancelText="No"
            onConfirm={() => handleDeleteProduct(product.id)}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Space orientation="vertical" style={{ width: "100%" }}>

      {isError && (
        <Alert
          type="error"
          showIcon
          message="Failed to load products"
          description={
            error instanceof Error
              ? error.message
              : "Something went wrong."
          }
        />
      )}

      {/* Search and Filters */}
      <Card
        style={{
          borderRadius: 8,
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          border: "1px solid #bcbac5;",
        }}
        styles={{ body: { padding: 12 } }}
      >
        <Space
          style={{
            width: "100%",
            justifyContent: "space-between",
          }}
          wrap
        >
          <Space wrap>
            <Input.Search
              placeholder="Search by product name"
              allowClear
              style={{ width: 300 }}
              value={searchText}
              onChange={(event) =>
                setSearchText(event.target.value)
              }
            />

            <Button
              type="primary"
              onClick={handleAddProduct}
              icon={<span>+</span>}
            >
              Add New Product
            </Button>
          </Space>

          <Select
            placeholder="Filter by category"
            allowClear
            style={{ width: 180 }}
            value={categoryFilter}
            onChange={(value) => setCategoryFilter(value)}
            options={categories.map((category) => ({
              label: category,
              value: category,
            }))}
          />
        </Space>
      </Card>

      {/* Products Table */}
      <Card
        style={{
          borderRadius: 8,
          boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
          border: "1px solid #bcbac5;",
        }}
        styles={{ body: { padding: 12 } }}
      >
        <Table<Product>
          rowKey="id"
          styles={{
            header: {
              cell: { backgroundColor: "#f5f5f5" },
            },
          }}
          columns={columns}
          dataSource={filteredProducts}
          loading={isLoading}
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ["5", "10", "20", "50"],
          }}
          scroll={{ x: true, y: "calc(100vh - 330px)" }}
        />
      </Card>

      {/* Add / Edit Product Drawer */}
      <Drawer
        title={editingProductId ? "Edit Product" : "Add New Product"}
        size={480}
        open={isDrawerOpen}
        onClose={handleDrawerClose}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={handleDrawerClose}>
              Cancel
            </Button>

            <Button
              type="primary"
              loading={saveProductMutation.isPending}
              onClick={() => form.submit()}
            >
              {editingProductId ? "Update Product" : "Create Product"}
            </Button>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveProduct}
          initialValues={{
            stockQuantity: 0,
            isActive: true,
          }}
        >
          <Form.Item
            label="Product Name"
            name="name"
            rules={[
              {
                required: true,
                message: "Please enter the product name.",
              },
            ]}
          >
            <Input placeholder="Enter product name" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              {
                required: true,
                message: "Please enter product description.",
              },
            ]}
          >
            <Input.TextArea
              rows={3}
              placeholder="Enter product description"
            />
          </Form.Item>

          <Form.Item
            label="Category"
            name="category"
            rules={[
              {
                required: true,
                message: "Please enter product category.",
              },
            ]}
          >
            <Input placeholder="Enter category" />
          </Form.Item>

          <Form.Item
            label="Price"
            name="price"
            rules={[
              {
                required: true,
                message: "Please enter product price.",
              },
            ]}
          >
            <InputNumber
              min={0.01}
              precision={2}
              style={{ width: "100%" }}
              placeholder="Enter product price"
            />
          </Form.Item>

          <Form.Item
            label="Stock Quantity"
            name="stockQuantity"
            rules={[
              {
                required: true,
                message: "Please enter stock quantity.",
              },
            ]}
          >
            <InputNumber
              min={0}
              precision={0}
              style={{ width: "100%" }}
              placeholder="Enter stock quantity"
            />
          </Form.Item>

          <Form.Item
            label="Product Image URL"
            name="imageUrl"
          >
            <Input placeholder="Enter image URL" />
          </Form.Item>

          <Form.Item
            label="Status"
            name="isActive"
            rules={[
              {
                required: true,
                message: "Please select product status.",
              },
            ]}
          >
            <Select
              options={[
                { label: "Active", value: true },
                { label: "Inactive", value: false },
              ]}
            />
          </Form.Item>
        </Form>
      </Drawer>
    </Space>
  );
}

export default Products;
