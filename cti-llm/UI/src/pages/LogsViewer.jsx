import React, { useEffect, useState } from "react";
import { Card, Tabs, Table, Input, Select, Button, Drawer, Space, Tag } from "antd";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";

const { TabPane } = Tabs;
const API_URL = import.meta.env.VITE_REACT_APP_API_URL || process.env.REACT_APP_API_URL || "";

function LogsViewer() {
  const { token } = useAuth();
  const [showLogin, setShowLogin] = useState(!token);

  useEffect(() => { setShowLogin(!token); }, [token]);
  if (!token) return <LoginModal open={showLogin} onClose={() => {}} />;

  // --- App Logs State ---
  const [appFilter, setAppFilter] = useState({ q: "", severity: "", sensor: "", page: 1, pageSize: 20 });
  const [appData, setAppData] = useState({ total: 0, items: [] });
  const [appDetail, setAppDetail] = useState(null);

  // --- Honeypot Logs State ---
  const [hpFilter, setHpFilter] = useState({ q: "", severity: "", service: "", page: 1, pageSize: 20 });
  const [hpData, setHpData] = useState({ total: 0, items: [] });
  const [hpDetail, setHpDetail] = useState(null);

  // Fetch App Logs
  useEffect(() => {
    axios.get(`${API_URL}/logs/app`, { params: appFilter })
      .then(res => setAppData(res.data));
  }, [appFilter]);
  // Fetch Honeypot Logs
  useEffect(() => {
    axios.get(`${API_URL}/logs/honeypot`, { params: hpFilter })
      .then(res => setHpData(res.data));
  }, [hpFilter]);

  // App log columns
  const appColumns = [
    { title: "Time", dataIndex: "timestamp" },
    { title: "Severity", dataIndex: "severity", render: v => <Tag color={v === "Critical" ? "red" : v === "High" ? "orange" : "default"}>{v}</Tag> },
    { title: "Sensor", dataIndex: "sensor" },
    { title: "Source IP", dataIndex: "source_ip" },
    { title: "Event Type", dataIndex: "event_type" },
    { title: "Message", dataIndex: "message" },
    {
      title: "Action", render: (_, row) => (
        <Button size="small" onClick={() => {
          axios.get(`${API_URL}/logs/app/${row._id}`).then(r => setAppDetail(r.data));
        }}>View</Button>
      )
    }
  ];

  // Honeypot log columns
  const hpColumns = [
    { title: "Time", dataIndex: "timestamp" },
    { title: "Severity", dataIndex: "severity", render: v => <Tag color={v === "Critical" ? "red" : v === "High" ? "orange" : "default"}>{v}</Tag> },
    { title: "Service", dataIndex: "service" },
    { title: "Src IP", dataIndex: "src_ip" },
    { title: "Dst Port", dataIndex: "dst_port" },
    { title: "Attack Type", dataIndex: "attack_type" },
    { title: "Malware Hash", dataIndex: "malware_hash" },
    {
      title: "Action", render: (_, row) => (
        <Button size="small" onClick={() => {
          axios.get(`${API_URL}/logs/honeypot/${row._id}`).then(r => setHpDetail(r.data));
        }}>View</Button>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Tabs defaultActiveKey="1" size="large">
          <TabPane tab="App Logs" key="1">
            <Space style={{ marginBottom: 16 }}>
              <Input placeholder="Search message/type" value={appFilter.q} onChange={e => setAppFilter(f => ({ ...f, q: e.target.value, page: 1 }))} />
              <Select placeholder="Severity" allowClear style={{ width: 120 }} onChange={v => setAppFilter(f => ({ ...f, severity: v, page: 1 }))}>
                <Select.Option value="Critical">Critical</Select.Option>
                <Select.Option value="High">High</Select.Option>
                <Select.Option value="Medium">Medium</Select.Option>
                <Select.Option value="Low">Low</Select.Option>
              </Select>
              <Input placeholder="Sensor" value={appFilter.sensor} onChange={e => setAppFilter(f => ({ ...f, sensor: e.target.value, page: 1 }))} />
            </Space>
            <Table
              dataSource={appData.items}
              columns={appColumns}
              rowKey="_id"
              pagination={{
                total: appData.total,
                pageSize: appFilter.pageSize,
                current: appFilter.page,
                onChange: page => setAppFilter(f => ({ ...f, page })),
              }}
              size="small"
            />
            <Drawer title={`Log Detail`} open={!!appDetail} onClose={() => setAppDetail(null)} width={600}>
              {appDetail && (
                <div>
                  <p><b>Time:</b> {appDetail.timestamp}</p>
                  <p><b>Severity:</b> {appDetail.severity}</p>
                  <p><b>Sensor:</b> {appDetail.sensor}</p>
                  <p><b>Source IP:</b> {appDetail.source_ip}</p>
                  <p><b>Event Type:</b> {appDetail.event_type}</p>
                  <p><b>Message:</b> {appDetail.message}</p>
                  <p><b>Full Object:</b></p>
                  <pre>{JSON.stringify(appDetail, null, 2)}</pre>
                </div>
              )}
            </Drawer>
          </TabPane>
          <TabPane tab="Honeypot Logs" key="2">
            <Space style={{ marginBottom: 16 }}>
              <Input placeholder="Search attack type/hash" value={hpFilter.q} onChange={e => setHpFilter(f => ({ ...f, q: e.target.value, page: 1 }))} />
              <Select placeholder="Severity" allowClear style={{ width: 120 }} onChange={v => setHpFilter(f => ({ ...f, severity: v, page: 1 }))}>
                <Select.Option value="Critical">Critical</Select.Option>
                <Select.Option value="High">High</Select.Option>
                <Select.Option value="Medium">Medium</Select.Option>
                <Select.Option value="Low">Low</Select.Option>
              </Select>
              <Input placeholder="Service" value={hpFilter.service} onChange={e => setHpFilter(f => ({ ...f, service: e.target.value, page: 1 }))} />
            </Space>
            <Table
              dataSource={hpData.items}
              columns={hpColumns}
              rowKey="_id"
              pagination={{
                total: hpData.total,
                pageSize: hpFilter.pageSize,
                current: hpFilter.page,
                onChange: page => setHpFilter(f => ({ ...f, page })),
              }}
              size="small"
            />
            <Drawer title={`Log Detail`} open={!!hpDetail} onClose={() => setHpDetail(null)} width={600}>
              {hpDetail && (
                <div>
                  <p><b>Time:</b> {hpDetail.timestamp}</p>
                  <p><b>Severity:</b> {hpDetail.severity}</p>
                  <p><b>Service:</b> {hpDetail.service}</p>
                  <p><b>Src IP:</b> {hpDetail.src_ip}</p>
                  <p><b>Dst Port:</b> {hpDetail.dst_port}</p>
                  <p><b>Attack Type:</b> {hpDetail.attack_type}</p>
                  <p><b>Malware Hash:</b> {hpDetail.malware_hash}</p>
                  <p><b>Full Object:</b></p>
                  <pre>{JSON.stringify(hpDetail, null, 2)}</pre>
                </div>
              )}
            </Drawer>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}

export default LogsViewer;