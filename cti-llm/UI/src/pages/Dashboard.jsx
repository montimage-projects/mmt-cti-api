import React, { useEffect, useState } from "react";
import { Row, Col, Card, Statistic, Table, Spin } from "antd";
import { PieChart, BarChart, LineChart } from "../components/Charts";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || process.env.REACT_APP_API_URL || "";

const Dashboard = () => {
  const { token } = useAuth();
  const [showLogin, setShowLogin] = useState(!token);

  useEffect(() => { setShowLogin(!token); }, [token]);
  if (!token) return <LoginModal open={showLogin} onClose={() => {}} />;

  const [stats, setStats] = useState(null);
  const [logsOverTime, setLogsOverTime] = useState([]);
  const [alertsBySeverity, setAlertsBySeverity] = useState([]);
  const [topDangerousIPs, setTopDangerousIPs] = useState([]);
  const [highlightEvents, setHighlightEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAll() {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };
      const [statsRes, logsRes, alertsRes, ipsRes, eventsRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/stats`, { headers }),
        axios.get(`${API_URL}/dashboard/logs-over-time`, { headers }),
        axios.get(`${API_URL}/dashboard/alerts-by-severity`, { headers }),
        axios.get(`${API_URL}/dashboard/top-dangerous-ips`, { headers }),
        axios.get(`${API_URL}/dashboard/highlight-events`, { headers }),
      ]);
      setStats(statsRes.data);
      setLogsOverTime(logsRes.data);
      setAlertsBySeverity(alertsRes.data);
      setTopDangerousIPs(ipsRes.data);
      setHighlightEvents(eventsRes.data);
      setLoading(false);
    }
    fetchAll();
  }, [token]);

  if (loading) return <Spin size="large" />;

  const statCards = [
    { title: "Total App Logs", value: stats.appLogs, change: null, bgColor: "bg-blue-500", icon: "📄" },
    { title: "Total Honeypot Logs", value: stats.honeypotLogs, change: null, bgColor: "bg-red-500", icon: "🐍" },
    { title: "Total Alerts", value: stats.alertCount, change: null, bgColor: "bg-yellow-500", icon: "⚠️" },
    { title: "Dangerous IPs", value: stats.iocCount, change: null, bgColor: "bg-green-500", icon: "🚨" },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={[16, 16]}>
        {statCards.map((stat, index) => (
          <Col span={6} key={index}>
            <Card 
              className="overflow-hidden border-0 shadow-apple"
              bodyStyle={{ padding: 0 }}
            >
              <div className="p-6">
                <div className="flex items-start">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${stat.bgColor}`}>
                    {stat.icon}
                  </div>
                  <div>
                    <div className="text-secondary-dark text-sm mb-1">{stat.title}</div>
                    <div className="text-3xl font-semibold text-primary-dark">{stat.value}</div>
                    {stat.change && (
                      <div className={`mt-1 text-sm ${
                        stat.change > 0 ? 'text-green-500' : 'text-red-500'
                      }`}>
                        {stat.change > 0 ? '↑' : '↓'} {Math.abs(stat.change)}% from last week
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Logs Over Time">
            <LineChart data={logsOverTime} xKey="_id" yKey="count" />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Alerts by Severity">
            <PieChart data={alertsBySeverity} nameKey="_id" valueKey="count" />
          </Card>
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Top 5 Dangerous IPs">
            <Table
              dataSource={topDangerousIPs}
              rowKey="ip"
              columns={[
                { title: "IP", dataIndex: "ip" },
                { title: "Score", dataIndex: "score" },
                { title: "Source", dataIndex: "source" },
                { title: "Latest Seen", dataIndex: "latest_seen" },
                { title: "Status", dataIndex: "enrich_status" },
              ]}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Highlight Events">
            <Table
              dataSource={highlightEvents}
              rowKey="_id"
              columns={[
                { title: "Time", dataIndex: "timestamp" },
                { title: "Severity", dataIndex: "severity" },
                { title: "Sensor", dataIndex: "sensor" },
                { title: "Message", dataIndex: "message" },
              ]}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;