import { useState, useEffect } from 'react';
import { Card, Select, Spin, Alert } from 'antd';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../../api';

const { Option } = Select;

const timeRanges = [
  { value: 24, label: '今日' },
  { value: 48, label: '昨日' },
  { value: 168, label: '近7天' },
  { value: 720, label: '近30天' },
];

const sortOptions = [
  { value: 'desc', label: '降序' },
  { value: 'asc', label: '升序' },
];

export default function SourceDistributionChart() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState(24);
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    loadData();
  }, [timeRange, sortOrder]);

  const sortData = (dataToSort) => {
    return dataToSort.sort((a, b) => {
      const countA = a.count || 0;
      const countB = b.count || 0;
      return sortOrder === 'desc' ? countB - countA : countA - countB;
    });
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.dashboard.sourceDistribution({ hours: timeRange });
      let distributionData = result.data || [];
      distributionData = sortData(distributionData);
      setData(distributionData);
    } catch (error) {
      console.error('Failed to load source distribution:', error);
      setError('无法加载日志来源分布数据，请检查后端服务是否正常运行');
      setData([]);
    }
    setLoading(false);
  };

  const handleRefresh = () => {
    loadData();
  };

  return (
    <Card
      title="日志来源分布"
      extra={
        <div className="flex items-center gap-2">
          <Select
            value={timeRange}
            onChange={setTimeRange}
            style={{ width: 100 }}
          >
            {timeRanges.map(range => (
              <Option key={range.value} value={range.value}>
                {range.label}
              </Option>
            ))}
          </Select>
          <Select
            value={sortOrder}
            onChange={setSortOrder}
            style={{ width: 80 }}
          >
            {sortOptions.map(option => (
              <Option key={option.value} value={option.value}>
                {option.label}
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
            <BarChart data={data} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" stroke="#8c8c8c" fontSize={12} />
              <YAxis type="category" dataKey="source" stroke="#8c8c8c" fontSize={12} width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #f0f0f0',
                  borderRadius: '8px',
                }}
                formatter={(value) => [`${value.toLocaleString()} 条`, '日志数量']}
              />
              <Bar dataKey="count" fill="#52c41a" radius={[0, 4, 4, 0]} />
            </BarChart>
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