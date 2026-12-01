
import { useState } from "react";

import {
  useDeleteUser,
  useGetUsers,
  useSaveUser,
} from "../../Services/user.services";

import type { UserDto, SaveUserRequest } from "../../types/users.types";
import { Gender, UserRole } from "../../types/users.types";

import { EditOutlined, DeleteOutlined } from "@ant-design/icons";

import {
  Alert,
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  message,
  Popconfirm,
  Select,
  Space,
  Tag,
} from "antd";

import type { Dayjs } from "dayjs";
import type { TableColumnsType } from "antd";

import ManagementToolbar from "../common/ManagementToolbar";
import ManagementTable from "../common/ManagementTable";
import dayjs from "dayjs";

type UserFormValues = {
  name: string;
  email: string;
  contactNumber: string;
  password?: string;
  role: UserRole;
  gender: Gender;
  dateofBirth?: Dayjs | null;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  pinCode?: string;
};

function Users() {
  const [searchText, setSearchText] = useState("");

  const [selectedRole, setSelectedRole] = useState<
    UserDto["role"] | undefined
  >();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [form] = Form.useForm<UserFormValues>();

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const saveUserMutation = useSaveUser();
  const deleteUserMutation = useDeleteUser();

  const {
    data: users = [],
    isLoading,
    isError,
    error,
  } = useGetUsers();

  const filteredUsers = users.filter((user) => {
    const search = searchText.toLowerCase();

    const matchesSearch =
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      user.phone.toLowerCase().includes(search);

    const matchesRole =
      selectedRole === undefined || user.role === selectedRole;

    return matchesSearch && matchesRole;
  });

  const handleSaveUser = async (values: UserFormValues) => {
    const userDetails: SaveUserRequest = {
      ...(editingUserId ? { id: editingUserId } : {}),
      name: values.name,
      email: values.email,
      contactNumber: values.contactNumber,
      password: values.password ?? "",
      role: values.role,

      gender: values.gender,
      dateofBirth: values.dateofBirth?.format("YYYY-MM-DD") ?? null,

      address: {
        addressLine1: values.addressLine1 ?? "",
        addressLine2: values.addressLine2 ?? "",
        city: values.city ?? "",
        district: values.district ?? "",
        state: values.state ?? "",
        country: values.country ?? "",
        pinCode: values.pinCode ?? "",
      },
    };

    try {
      await saveUserMutation.mutateAsync(userDetails);

      message.success(
        editingUserId
          ? "User updated successfully."
          : "User created successfully."
      );
      handleDrawerClose();
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Failed to save user."
      );
    }
  };

  const handleAddUser = () => {
    setEditingUserId(null);
    form.resetFields();
    setIsDrawerOpen(true);
  };

  const handleEditUser = (user: UserDto) => {
    setEditingUserId(user.id);
    form.resetFields();
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      contactNumber: user.phone,
      addressLine1: user.address.addressLine1,
      addressLine2: user.address.addressLine2,
      city: user.address.city,
      district: user.address.district,
      state: user.address.state,
      country: user.address.country,
      pinCode: user.address.pinCode,
      role: user.role,
      gender: user.gender,
      dateofBirth: user.dateofBirth ? dayjs(user.dateofBirth) : null,
    });
    setIsDrawerOpen(true);
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await deleteUserMutation.mutateAsync({ id });
      message.success("User deleted successfully.");
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : "Failed to delete user."
      );
    }
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
    setEditingUserId(null);
    form.resetFields();
  };

  const columns: TableColumnsType<UserDto> = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role: UserDto["role"]) =>
        role === UserRole.Admin ? (
          <Tag
            style={{
              borderRadius: 4,
              padding: "0 8px",
              border: "1px solid #1890ff",
            }}
            color="blue"
          >
            Admin
          </Tag>
        ) : (
          <Tag
            style={{
              borderRadius: 4,
              padding: "0 8px",
              border: "1px solid #52c41a",
            }}
            color="green"
          >
            User
          </Tag>
        ),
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
      render: (_: unknown, user: UserDto) => (
        <Space size={4}>
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEditUser(user)}
          />

          <Popconfirm
            title="Are you sure you want to delete this user?"
            okText="Yes"
            cancelText="No"
            description={`This action cannot be undone. User: ${user.name}`}
            onConfirm={() => handleDeleteUser(user.id)}
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              loading={deleteUserMutation.isPending}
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
          message="Failed to load users"
          description={
            error instanceof Error ? error.message : "Something went wrong."
          }
        />
      )}

      {/* Reusable Toolbar */}
      <ManagementToolbar
        searchValue={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Search by name, email or phone"
        actionLabel="Add New User"
        onAction={handleAddUser}
        filter={
          <Select
            placeholder="Filter by role"
            allowClear
            style={{ width: 160 }}
            value={selectedRole}
            onChange={setSelectedRole}
            options={[
              { label: "User", value: UserRole.User },
              { label: "Admin", value: UserRole.Admin },
            ]}
          />
        }
      />

      {/* Reusable Table */}
      <ManagementTable<UserDto>
        rowKey="id"
        columns={columns}
        dataSource={filteredUsers}
        loading={isLoading}
      />

      <Drawer
        title={editingUserId ? "Edit User" : "Add New User"}
        size={480}
        open={isDrawerOpen}
        onClose={handleDrawerClose}
        destroyOnHidden
        extra={
          <Space>
            <Button onClick={handleDrawerClose}>Cancel</Button>

            <Button
              type="primary"
              loading={saveUserMutation.isPending}
              onClick={() => form.submit()}
            >
              {editingUserId ? "Update User" : "Create User"}
            </Button>
          </Space>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSaveUser}
          initialValues={{
            role: UserRole.User,
            gender: Gender.Undefined,
          }}
        >
          <Form.Item
            label="Full Name"
            name="name"
            rules={[
              { required: true, message: "Please enter the full name." },
            ]}
          >
            <Input placeholder="Enter full name" />
          </Form.Item>

          <Form.Item
            label="Email Address"
            name="email"
            rules={[
              { required: true, message: "Please enter an email address." },
              { type: "email", message: "Please enter a valid email." },
            ]}
          >
            <Input placeholder="Enter email address" />
          </Form.Item>

          <Form.Item
            label="Phone Number"
            name="contactNumber"
            rules={[
              { required: true, message: "Please enter a phone number." },
            ]}
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>

          <Form.Item
            label={editingUserId ? "New Password (optional)" : "Password"}
            name="password"
            rules={[
              ...(!editingUserId
                ? [{ required: true, message: "Please enter a password." }]
                : []),
              { min: 6, message: "Password must be at least 6 characters." },
            ]}
          >
            <Input.Password
              placeholder={
                editingUserId
                  ? "Leave blank to keep the current password"
                  : "Enter password"
              }
            />
          </Form.Item>

          <Form.Item label="Gender" name="gender">
            <Select
              placeholder="Select gender"
              options={[
                { label: "Male", value: Gender.Male },
                { label: "Female", value: Gender.Female },
              ]}
            />
          </Form.Item>

          <Form.Item label="Date of Birth" name="dateofBirth">
            <DatePicker
              style={{ width: "100%" }}
              placeholder="Select date of birth"
              format="DD-MM-YYYY"
            />
          </Form.Item>

          <Form.Item label="Address Line 1" name="addressLine1">
            <Input placeholder="House number, street" />
          </Form.Item>

          <Form.Item label="Address Line 2" name="addressLine2">
            <Input placeholder="Area, landmark (optional)" />
          </Form.Item>

          <Form.Item label="City" name="city">
            <Input placeholder="Enter city" />
          </Form.Item>

          <Form.Item label="District" name="district">
            <Input placeholder="Enter district" />
          </Form.Item>

          <Form.Item label="State" name="state">
            <Input placeholder="Enter state" />
          </Form.Item>

          <Form.Item label="Country" name="country">
            <Input placeholder="Enter country" />
          </Form.Item>

          <Form.Item label="PIN Code" name="pinCode">
            <Input placeholder="Enter PIN code" maxLength={10} />
          </Form.Item>

          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: "Please select a role." }]}
          >
            <Select
              options={[
                { label: "User", value: UserRole.User },
                { label: "Admin", value: UserRole.Admin },
              ]}
            />
          </Form.Item>
        </Form>
      </Drawer>
    </Space>
  );
}

export default Users;
