import React, { useEffect, useState } from "react";
import { Card, Tabs, Table, Input, Select, Button, Drawer, Tag, Space } from "antd";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";

const { TabPane } = Tabs;
const API_URL = import.meta.env.VITE_REACT_APP_API_URL || process.env.REACT_APP_API_URL || "";

function IOCPage() {
  const { token } = useAuth();
  const [showLogin, setShowLogin] = useState(!token);

  useEffect(() => { setShowLogin(!token); }, [token]);
  if (!token) return <LoginModal open={showLogin} onClose={() => {}} />;

  // --- Dangerous IPs state ---
  const [ipFilter, setIpFilter] = useState({ q: "", source: "", status: "", minScore: "", page: 1, pageSize: 20 });
  const [ipData, setIpData] = useState({ total: 0, items: [] });
  const [ipDetail, setIpDetail] = useState(null);

  // --- Weak Credentials state ---
  const [credFilter, setCredFilter] = useState({ q: "", source: "", page: 1, pageSize: 20 });
  const [credData, setCredData] = useState({ total: 0, items: [] });
  const [credDetail, setCredDetail] = useState(null);

  // Fetch data Dangerous IPs
  useEffect(() => {
    if (!token) return;
    axios.get(`${API_URL}/ioc/dangerous-ips`, {
      params: ipFilter,
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setIpData(res.data));
  }, [ipFilter, token]);

  // Fetch data Weak Credentials
  useEffect(() => {
    if (!token) return;
    axios.get(`${API_URL}/ioc/weak-credentials`, {
      params: credFilter,
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setCredData(res.data));
  }, [credFilter, token]);

  // Table columns
  const ipColumns = [
    { title: "IP", dataIndex: "ip" },
    { title: "Score", dataIndex: "score", render: v => <Tag color={v > 80 ? "red" : v > 50 ? "orange" : "green"}>{v}</Tag> },
    { title: "Source", dataIndex: "source" },
    { title: "First Seen", dataIndex: "first_seen" },
    { title: "Last Seen", dataIndex: "last_seen" },
    { title: "Count", dataIndex: "count" },
    { title: "Status", dataIndex: "enrich_status" },
    {
      title: "Action", render: (_, row) => (
        <Button size="small" onClick={() => {
          axios.get(`${API_URL}/ioc/dangerous-ips/${row.ip}`, {
            headers: { Authorization: `Bearer ${token}` }
          }).then(r => setIpDetail(r.data));
        }}>View</Button>
      )
    }
  ];
  const credColumns = [
    { title: "Username", dataIndex: "username" },
    { title: "Password", dataIndex: "password" },
    { title: "Source", dataIndex: "source" },
    { title: "Time", dataIndex: "timestamp" },
    { title: "IP", dataIndex: "ip" },
    {
      title: "Action", render: (_, row) => (
        <Button size="small" onClick={() => {
          axios.get(`${API_URL}/ioc/weak-credentials/${row._id}`, {
            headers: { Authorization: `Bearer ${token}` }
          }).then(r => setCredDetail(r.data));
        }}>View</Button>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Tabs defaultActiveKey="1" size="large">
          <TabPane tab="Dangerous IPs" key="1">
            <Space style={{ marginBottom: 16 }}>
              <Input placeholder="Search IP" value={ipFilter.q} onChange={e => setIpFilter(f => ({ ...f, q: e.target.value, page: 1 }))} />
              <Select
                placeholder="Source"
                allowClear
                style={{ width: 120 }}
                onChange={v => setIpFilter(f => ({ ...f, source: v, page: 1 }))}
              >
                <Select.Option value="honeypot">Honeypot</Select.Option>
                <Select.Option value="app">App</Select.Option>
              </Select>
              <Select
                placeholder="Enrich Status"
                allowClear
                style={{ width: 150 }}
                onChange={v => setIpFilter(f => ({ ...f, status: v, page: 1 }))}
              >
                <Select.Option value="done">Done</Select.Option>
                <Select.Option value="pending">Pending</Select.Option>
              </Select>
              <Input placeholder="Min Score" type="number" style={{ width: 100 }} onChange={e => setIpFilter(f => ({ ...f, minScore: e.target.value, page: 1 }))} />
            </Space>
            <Table
              dataSource={ipData.items}
              columns={ipColumns}
              rowKey="ip"
              pagination={{
                total: ipData.total,
                pageSize: ipFilter.pageSize,
                current: ipFilter.page,
                onChange: page => setIpFilter(f => ({ ...f, page })),
              }}
              size="small"
            />
            <Drawer title={`Dangerous IP Detail`} open={!!ipDetail} onClose={() => setIpDetail(null)} width={600}>
              {ipDetail && (
                <div>
                  <p><b>IP:</b> {ipDetail.ip}</p>
                  <p><b>Score:</b> {ipDetail.score}</p>
                  <p><b>Enrich Status:</b> {ipDetail.enrich_status}</p>
                  <p><b>First Seen:</b> {ipDetail.first_seen}</p>
                  <p><b>Last Seen:</b> {ipDetail.last_seen}</p>
                  <p><b>Source:</b> {ipDetail.source}</p>
                  <p><b>Enrich Data:</b>
                    <pre>{JSON.stringify(ipDetail.geoip, null, 2)}</pre>
                    <pre>{JSON.stringify(ipDetail.abuseipdb, null, 2)}</pre>
                  </p>
                  <h4>Related Logs</h4>
                  <Table
                    dataSource={ipDetail.relatedLogs}
                    columns={[
                      { title: "Time", dataIndex: "timestamp" },
                      { title: "Severity", dataIndex: "severity" },
                      { title: "Message", dataIndex: "message" },
                    ]}
                    rowKey="_id"
                    size="small"
                    pagination={false}
                  />
                </div>
              )}
            </Drawer>
          </TabPane>
          <TabPane tab="Weak Credentials" key="2">
            <Space style={{ marginBottom: 16 }}>
              <Input placeholder="Search Username" value={credFilter.q} onChange={e => setCredFilter(f => ({ ...f, q: e.target.value, page: 1 }))} />
              <Select
                placeholder="Source"
                allowClear
                style={{ width: 120 }}
                onChange={v => setCredFilter(f => ({ ...f, source: v, page: 1 }))}
              >
                <Select.Option value="honeypot">Honeypot</Select.Option>
                <Select.Option value="app">App</Select.Option>
              </Select>
            </Space>
            <Table
              dataSource={credData.items}
              columns={credColumns}
              rowKey="_id"
              pagination={{
                total: credData.total,
                pageSize: credFilter.pageSize,
                current: credFilter.page,
                onChange: page => setCredFilter(f => ({ ...f, page })),
              }}
              size="small"
            />
            <Drawer title={`Credential Detail`} open={!!credDetail} onClose={() => setCredDetail(null)} width={600}>
              {credDetail && (
                <div>
                  <p><b>Username:</b> {credDetail.username}</p>
                  <p><b>Password:</b> {credDetail.password}</p>
                  <p><b>IP:</b> {credDetail.ip}</p>
                  <p><b>Source:</b> {credDetail.source}</p>
                  <p><b>Time:</b> {credDetail.timestamp}</p>
                  <h4>Related Logs</h4>
                  <Table
                    dataSource={credDetail.relatedLogs}
                    columns={[
                      { title: "Time", dataIndex: "timestamp" },
                      { title: "Severity", dataIndex: "severity" },
                      { title: "Message", dataIndex: "message" },
                    ]}
                    rowKey="_id"
                    size="small"
                    pagination={false}
                  />
                </div>
              )}
            </Drawer>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}

export default IOCPage;