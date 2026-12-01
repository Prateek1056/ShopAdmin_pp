import {
  Card,
  Table,
} from "antd";

import type { TableColumnsType } from "antd";

type ManagementTableProps<T extends object> = {
  columns: TableColumnsType<T>;
  dataSource: T[];
  loading: boolean;
  rowKey: keyof T & string;
};

function ManagementTable<T extends object>({
  columns,
  dataSource,
  loading,
  rowKey,
}: ManagementTableProps<T>) {
  return (
    <Card
      style={{
        borderRadius: 8,
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
        border: "1px solid #bcbac5",
      }}
      styles={{ body: { padding: 12 } }}
    >
      <Table<T>
        rowKey={rowKey}
        styles={{
          header: {
            cell: {
              backgroundColor: "#f5f5f5",
            },
          },
        }}
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: ["5", "10", "20", "50"],
        }}
        scroll={{
          x: true,
          y: "calc(100vh - 330px)",
        }}
      />
    </Card>
  );
}

export default ManagementTable;
