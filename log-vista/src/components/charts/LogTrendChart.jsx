import { useState, useEffect } from 'react';
import { Card, Select, Spin, Alert } from 'antd';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../../api';

const { Option } = Select;

const timeRanges = [
  { value: 24, label: '今日' },
  { value: 48, label: '昨日' },
  { value: 168, label: '近7天' },
  { value: 720, label: '近30天' },
];

export default function LogTrendChart() {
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
      const result = await api.dashboard.logTrend({ hours: timeRange });
      const trendData = result.data || [];
      setData(trendData);
    } catch (error) {
      console.error('Failed to load log trend:', error);
      setError('无法加载日志趋势数据，请检查后端服务是否正常运行');
      setData([]);
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadData();
  };

  return (
    <Card
      title="日志趋势"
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
            <AreaChart data={data}>
              <defs>
                <linearGradient id="logGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1890ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#1890ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="time" stroke="#8c8c8c" fontSize={12} />
              <YAxis stroke="#8c8c8c" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #f0f0f0',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value.toLocaleString()} 条`, '日志数量']}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#1890ff"
                fillOpacity={1}
                fill="url(#logGradient)"
              />
            </AreaChart>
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