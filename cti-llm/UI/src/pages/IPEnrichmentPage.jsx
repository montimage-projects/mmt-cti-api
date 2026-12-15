import React, { useEffect, useState } from "react";
import { Card, Input, Button, Table, Drawer, Space, Tag, message } from "antd";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import LoginModal from "../components/LoginModal";

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || process.env.REACT_APP_API_URL || "";

function IPEnrichmentPage() {
  const { token } = useAuth();
  const [showLogin, setShowLogin] = useState(!token);

  useEffect(() => { setShowLogin(!token); }, [token]);
  if (!token) return <LoginModal open={showLogin} onClose={() => {}} />;

  const [queryIp, setQueryIp] = useState("");
  const [lookupData, setLookupData] = useState(null);
  const [enrichedList, setEnrichedList] = useState({ total: 0, items: [] });
  const [listFilter, setListFilter] = useState({ q: "", status: "", page: 1, pageSize: 20 });
  const [detail, setDetail] = useState(null);

  // Danh sách enrich history
  useEffect(() => {
    axios.get(`${API_URL}/ip-enrichment`, { params: listFilter })
      .then(res => setEnrichedList(res.data));
  }, [listFilter]);

  // Tra cứu enrich IP
  const handleLookup = () => {
    if (!queryIp) return;
    axios.get(`${API_URL}/ip-enrichment/lookup`, { params: { ip: queryIp } })
      .then(res => {
        setLookupData(res.data);
        if (res.data.status === "pending") message.info("Đang tiến hành enrich IP này, hãy kiểm tra lại sau.");
      });
  };

  const columns = [
    { title: "IP", dataIndex: "ip" },
    { title: "Last Checked", dataIndex: "last_checked" },
    { title: "Status", dataIndex: "status", render: v => <Tag color={v === "success" ? "green" : v === "error" ? "red" : "orange"}>{v}</Tag> },
    {
      title: "Action", render: (_, row) => (
        <Button size="small" onClick={() => {
          axios.get(`${API_URL}/ip-enrichment/${row.ip}`).then(r => setDetail(r.data));
        }}>View</Button>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card title="IP Enrichment Lookup">
        <Space>
          <Input placeholder="Enter IP..." value={queryIp} onChange={e => setQueryIp(e.target.value)} style={{ width: 200 }} />
          <Button type="primary" onClick={handleLookup}>Lookup</Button>
        </Space>
        {lookupData && (
          <div style={{ marginTop: 16 }}>
            <p><b>IP:</b> {lookupData.ip}</p>
            <p><b>Status:</b> <Tag color={lookupData.status === "success" ? "green" : lookupData.status === "error" ? "red" : "orange"}>{lookupData.status}</Tag></p>
            <p><b>Last Checked:</b> {lookupData.last_checked}</p>
            <p><b>GeoIP:</b> <pre>{JSON.stringify(lookupData.geoip, null, 2)}</pre></p>
            <p><b>AbuseIPDB:</b> <pre>{JSON.stringify(lookupData.abuseipdb, null, 2)}</pre></p>
            <p><b>Shodan:</b> <pre>{JSON.stringify(lookupData.shodan, null, 2)}</pre></p>
            <p><b>VirusTotal:</b> <pre>{JSON.stringify(lookupData.virus_total, null, 2)}</pre></p>
            <p><b>AlienVault:</b> <pre>{JSON.stringify(lookupData.alienvault, null, 2)}</pre></p>
          </div>
        )}
      </Card>
      <Card title="Enrichment History" style={{ marginTop: 24 }}>
        <Space style={{ marginBottom: 16 }}>
          <Input placeholder="Search IP" value={listFilter.q} onChange={e => setListFilter(f => ({ ...f, q: e.target.value, page: 1 }))} />
          <Input placeholder="Status" value={listFilter.status} onChange={e => setListFilter(f => ({ ...f, status: e.target.value, page: 1 }))} />
        </Space>
        <Table
          dataSource={enrichedList.items}
          columns={columns}
          rowKey="ip"
          pagination={{
            total: enrichedList.total,
            pageSize: listFilter.pageSize,
            current: listFilter.page,
            onChange: page => setListFilter(f => ({ ...f, page })),
          }}
          size="small"
        />
        <Drawer title="IP Enrichment Detail" open={!!detail} onClose={() => setDetail(null)} width={600}>
          {detail && (
            <div>
              <p><b>IP:</b> {detail.ip}</p>
              <p><b>Status:</b> <Tag color={detail.status === "success" ? "green" : detail.status === "error" ? "red" : "orange"}>{detail.status}</Tag></p>
              <p><b>Last Checked:</b> {detail.last_checked}</p>
              <p><b>GeoIP:</b> <pre>{JSON.stringify(detail.geoip, null, 2)}</pre></p>
              <p><b>AbuseIPDB:</b> <pre>{JSON.stringify(detail.abuseipdb, null, 2)}</pre></p>
              <p><b>Shodan:</b> <pre>{JSON.stringify(detail.shodan, null, 2)}</pre></p>
              <p><b>VirusTotal:</b> <pre>{JSON.stringify(detail.virus_total, null, 2)}</pre></p>
              <p><b>AlienVault:</b> <pre>{JSON.stringify(detail.alienvault, null, 2)}</pre></p>
            </div>
          )}
        </Drawer>
      </Card>
    </div>
  );
}

export default IPEnrichmentPage;