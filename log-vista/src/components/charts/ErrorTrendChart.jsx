import { useState, useEffect } from 'react';
import { Card, Select, Spin, Alert } from 'antd';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Dot } from 'recharts';
import { api } from '../../api';

const { Option } = Select;

const timeRanges = [
  { value: 24, label: '今日' },
  { value: 48, label: '昨日' },
  { value: 168, label: '近7天' },
  { value: 720, label: '近30天' },
];

export default function ErrorTrendChart() {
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
      const result = await api.dashboard.errorTrend({ hours: timeRange });
      const trendData = result.data || [];
      setData(trendData);
    } catch (error) {
      console.error('Failed to load error trend:', error);
      setError('无法加载错误率趋势数据，请检查后端服务是否正常运行');
      setData([]);
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadData();
  };

  return (
    <Card
      title="错误率趋势"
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
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#8c8c8c" fontSize={12} />
              <YAxis stroke="#8c8c8c" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #f0f0f0',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value.toLocaleString()} 条`, '错误数量']}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#ff4d4f"
                strokeWidth={2}
                dot={<Dot fill="#ff4d4f" stroke="#ff4d4f" strokeWidth={2} r={5} />}
                activeDot={{ r: 8, fill: '#ff4d4f', stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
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