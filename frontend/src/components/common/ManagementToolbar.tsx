
import type { ReactNode } from "react";

import {
  Button,
  Card,
  Input,
  Space,
} from "antd";

type ManagementToolbarProps = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  actionLabel: string;
  onAction: () => void;
  filter?: ReactNode;
};

function ManagementToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  actionLabel,
  onAction,
  filter,
}: ManagementToolbarProps) {
  return (
    <Card
      style={{
        borderRadius: 8,
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        border: "1px solid #bcbac5",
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
            placeholder={searchPlaceholder}
            allowClear
            style={{ width: 300 }}
            value={searchValue}
            onChange={(event) =>
              onSearchChange(event.target.value)
            }
          />

          <Button
            type="primary"
            icon={<span>+</span>}
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        </Space>

        {filter}
      </Space>
    </Card>
  );
}

export default ManagementToolbar;
