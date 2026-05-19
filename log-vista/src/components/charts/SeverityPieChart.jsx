import { useState, useEffect } from 'react';
import { Card, Select, Spin, Alert } from 'antd';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { api } from '../../api';

const { Option } = Select;

const timeRanges = [
  { value: 24, label: '今日' },
  { value: 48, label: '昨日' },
  { value: 168, label: '近7天' },
  { value: 720, label: '近30天' },
];

export default function SeverityPieChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState(24);

  useEffect(() => {
    loadData();
  }, [timeRange]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.dashboard.severityDistribution({ hours: timeRange });
      const distributionData = result.data || [];
      setData(distributionData);
    } catch (error) {
      console.error('Failed to load severity distribution:', error);
      setError('无法加载日志级别分布数据，请检查后端服务是否正常运行');
      setData([]);
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadData();
  };

  const total = data.reduce((sum, item) => sum + (item.value || 0), 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm">
          <p className="font-medium text-gray-800">{item.name}</p>
          <p className="text-sm text-gray-500">数量: {item.value.toLocaleString()} 条</p>
          <p className="text-sm text-gray-500">占比: {percentage}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card
      title="日志级别分布"
      extra={
        <div className="flex items-center gap-2">
          <Select
            value={timeRange}
            onChange={setTimeRange}
            style={{ width: 120 }}
          >
            {timeRanges.map(range => (
              <Option key={range.value} value={range.value}>
                {range.label}
              </Option>
            ))}
          </Select>
        </div>
      }
      className="!rounded-xl !shadow-sm"
    >
      {loading ? (
        <div className="h-80 flex items-center justify-center">
          <Spin size="large" />
        </div>
      ) : error ? (
        <Alert message={error} type="error" showIcon />
      ) : data.length === 0 ? (
        <div className="h-80 flex items-center justify-center text-gray-400">
          暂无数据
        </div>
      ) : (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="mt-3 text-right">
        <button
          onClick={handleRefresh}
          className="text-sm text-blue-500 hover:text-blue-600"
        >
          刷新数据
        </button>
      </div>
    </Card>
  );
}