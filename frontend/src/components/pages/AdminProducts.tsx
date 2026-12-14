import { useState } from "react";

import {
  Alert,
  Button,
  Drawer,
  Form,
  Image,
  Input,
  InputNumber,
  message,
  Popconfirm,
  Select,
  Space,
  Tag,
  Typography,
  Upload,
} from "antd";

import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  LoadingOutlined,
} from "@ant-design/icons";

import type { TableColumnsType } from "antd";

import {
  useProducts,
  useSaveProduct,
  useDeleteProduct,
  useUploadProductImage,
} from "../../features/products/useProducts";

import type {
  Product,
  SaveProductRequestDto,
} from "../../features/products/products.types";

import ManagementToolbar from "../common/ManagementToolbar";
import ManagementTable from "../common/ManagementTable";

type ProductFormValues = {
  name: string;
  description: string;
  price: number;
  category: string;
  stockQuantity: number;
  imageUrl?: string;
  imagePublicId?: string;
};

function AdminProducts() {
  const [searchText, setSearchText] = useState("");

  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [form] = Form.useForm<ProductFormValues>();

  const imageUrl = Form.useWatch("imageUrl", form);

  const saveProductMutation = useSaveProduct();
  const deleteProductMutation = useDeleteProduct();

  const { data: products = [], isLoading, isError, error } = useProducts();

  const uploadImageMutation = useUploadProductImage();

  const categories = ["Electronics", "Home Decor", "Apparel", "Accessories"];

  const filteredProducts = products.filter((product) => {
    const search = searchText.toLowerCase();

    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search);

    const matchesCategory =
      categoryFilter === undefined || product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleSaveProduct = async (values: ProductFormValues) => {
    const productDetails: SaveProductRequestDto = {
      ...(editingProductId && { id: editingProductId }),
      name: values.name,
      description: values.description,
      price: values.price,
      category: values.category,
      stockQuantity: values.stockQuantity,
      imageUrl: values.imageUrl || "",
      imagePublicId: values.imagePublicId || "",
    };

    try {
      await saveProductMutation.mutateAsync(productDetails);

      message.success(
        editingProductId
          ? "Product updated successfully."
          : "Product created successfully.",
      );

      handleDrawerClose();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Failed to save product.",
      );
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      message.error("Only JPG, PNG and WEBP images are allowed.");
      return false;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("Image size cannot exceed 5 MB.");
      return false;
    }
    try {
      const result = await uploadImageMutation.mutateAsync(file);

      form.setFieldsValue({
        imageUrl: result.url,
        imagePublicId: result.publicId,
      });

      message.success("Product image uploaded successfully.");
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Failed to upload product image.",
      );
    }

    return false;
  };

  const handleAddProduct = () => {
    setEditingProductId(null);
    form.resetFields();

    form.setFieldsValue({
      stockQuantity: 0,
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
      imagePublicId: product.imagePublicId,
    });

    setIsDrawerOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteProductMutation.mutateAsync({ id });

      message.success("Product deleted successfully.");
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Failed to delete product.",
      );
    }
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingProductId(null);
    form.resetFields();
  };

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
          <Typography.Text type="secondary">No Image</Typography.Text>
        ),
    },
    {
      title: "Product",
      dataIndex: "name",
      key: "name",
      render: (_: string, product: Product) => (
        <Space orientation="vertical" size={0}>
          <Typography.Text strong>{product.name}</Typography.Text>

          <Typography.Text
            type="secondary"
            ellipsis={{ tooltip: product.description }}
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
      render: (price: number) => `₹${price.toLocaleString("en-IN")}`,
    },
    {
      title: "Stock",
      dataIndex: "stockQuantity",
      key: "stockQuantity",
    },
    {
      title: "Status",
      dataIndex: "stockQuantity",
      key: "status",
      render: (stockQuantity: number) => {
        if (stockQuantity === 0) {
          return <Tag color="error">Out of stock</Tag>;
        }

        if (stockQuantity < 5) {
          return <Tag color="warning">{stockQuantity} left</Tag>;
        }

        return <Tag color="success">Available</Tag>;
      },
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
            <Button type="text" danger icon={<DeleteOutlined />} />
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
            error instanceof Error ? error.message : "Something went wrong."
          }
        />
      )}

      <ManagementToolbar
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search by product name"
        actionLabel="Add New Product"
        onAction={handleAddProduct}
        filter={
          <Select
            placeholder="Filter by category"
            allowClear
            style={{ width: 180 }}
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={categories.map((category) => ({
              label: category,
              value: category,
            }))}
          />
        }
      />

      <ManagementTable<Product>
        rowKey="id"
        columns={columns}
        dataSource={filteredProducts}
        loading={isLoading}
      />

      <Drawer
        title={editingProductId ? "Edit Product" : "Add New Product"}
        size={480}
        open={isDrawerOpen}
        onClose={handleDrawerClose}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={handleDrawerClose}>Cancel</Button>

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
            <Input.TextArea rows={3} placeholder="Enter product description" />
          </Form.Item>

          <Form.Item
            label="Category"
            name="category"
            rules={[
              {
                required: true,
                message: "Please select a product category.",
              },
            ]}
          >
            <Select
              placeholder="Select product category"
              options={categories.map((category) => ({
                label: category,
                value: category,
              }))}
            />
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

          <Form.Item label="Product Image">
            <Space orientation="vertical" size={12}>
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt="Product preview"
                  width={140}
                  height={120}
                  style={{
                    objectFit: "contain",
                    border: "1px solid #d9d9d9",
                    borderRadius: 8,
                    padding: 5,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 140,
                    height: 120,
                    border: "1px dashed #d9d9d9",
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#999",
                  }}
                >
                  No Image Selected
                </div>
              )}

              <Upload
                accept="image/png,image/jpeg,image/webp"
                showUploadList={false}
                beforeUpload={handleImageUpload}
              >
                <Button
                  icon={
                    uploadImageMutation.isPending ? (
                      <LoadingOutlined />
                    ) : (
                      <PlusOutlined />
                    )
                  }
                  loading={uploadImageMutation.isPending}
                  disabled={uploadImageMutation.isPending}
                >
                  {imageUrl ? "Change Image" : "Upload Image"}
                </Button>
              </Upload>
            </Space>
          </Form.Item>

          <Form.Item name="imageUrl" hidden>
            <Input />
          </Form.Item>

          <Form.Item name="imagePublicId" hidden>
            <Input />
          </Form.Item>
        </Form>
      </Drawer>
    </Space>
  );
}

export default AdminProducts;
