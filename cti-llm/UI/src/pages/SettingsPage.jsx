import React, { useEffect, useState } from "react";
import { Card, Tabs, Form, Input, Button, Table, Modal, Select, message, Popconfirm } from "antd";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import LoginModal from "../components/LoginModal";

const { TabPane } = Tabs;

const API_URL = import.meta.env.VITE_REACT_APP_API_URL || process.env.REACT_APP_API_URL || "";

function SettingsPage() {
  const { token, role } = useAuth();
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(!token);

  useEffect(() => { setShowLogin(!token); }, [token]);
  if (!token) return <LoginModal open={showLogin} onClose={() => {}} />;

  // --- Settings state ---
  const [settings, setSettings] = useState({});
  const [settingsForm] = Form.useForm();

  // --- User state ---
  const [users, setUsers] = useState([]);
  const [userForm] = Form.useForm();
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/settings`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => { setSettings(r.data); settingsForm.setFieldsValue(r.data); });

    axios.get(`${API_URL}/settings/users`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => setUsers(r.data));
  }, [token]);

  // Save settings
  const handleSaveSettings = (values) => {
    axios.put(`${API_URL}/settings`, values, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(r => {
      message.success("Settings updated!"); setSettings(r.data);
    });
  };

  // Add user
  const handleAddUser = (values) => {
    axios.post(`${API_URL}/settings/users`, values, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(() => {
      message.success("User added!");
      setShowUserModal(false);
      axios.get(`${API_URL}/settings/users`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => setUsers(r.data));
    });
  };

  // Delete user
  const handleDeleteUser = (id) => {
    axios.delete(`${API_URL}/settings/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(() => {
      message.success("User deleted!");
      setUsers(users.filter(u => u._id !== id));
    });
  };

  const userColumns = [
    { title: "Username", dataIndex: "username" },
    { title: "Email", dataIndex: "email" },
    { title: "Role", dataIndex: "role" },
    {
      title: "Action", render: (_, row) => (
        <Popconfirm title="Delete user?" onConfirm={() => handleDeleteUser(row._id)}>
          <Button danger size="small">Delete</Button>
        </Popconfirm>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Tabs defaultActiveKey="1" size="large">
          <TabPane tab="System Settings" key="1">
            <Form form={settingsForm} onFinish={handleSaveSettings} layout="vertical" initialValues={settings}>
              <Form.Item label="AbuseIPDB API Key" name="abuseipdb_key"><Input /></Form.Item>
              <Form.Item label="Shodan API Key" name="shodan_key"><Input /></Form.Item>
              <Form.Item label="VirusTotal API Key" name="virustotal_key"><Input /></Form.Item>
              <Form.Item label="AlienVault API Key" name="alienvault_key"><Input /></Form.Item>
              <Form.Item label="Enrichment Interval (hours)" name="enrichment_interval"><Input type="number" /></Form.Item>
              <Form.Item label="Alert Threshold" name="alert_threshold"><Input type="number" /></Form.Item>
              <Form.Item label="Notify Email" name="notify_email"><Input /></Form.Item>
              <Button type="primary" htmlType="submit">Save</Button>
            </Form>
          </TabPane>
          <TabPane tab="User Management" key="2">
            <Button type="primary" onClick={() => setShowUserModal(true)} style={{ marginBottom: 16 }}>Add User</Button>
            <Table dataSource={users} columns={userColumns} rowKey="_id" pagination={false} size="small" />
            <Modal title="Add User" open={showUserModal} onCancel={() => setShowUserModal(false)} onOk={() => userForm.submit()}>
              <Form form={userForm} onFinish={handleAddUser} layout="vertical">
                <Form.Item label="Username" name="username" rules={[{ required: true }]}><Input /></Form.Item>
                <Form.Item label="Email" name="email"><Input /></Form.Item>
                <Form.Item label="Password" name="password" rules={[{ required: true }]}><Input.Password /></Form.Item>
                <Form.Item label="Role" name="role" initialValue="analyst">
                  <Select>
                    <Select.Option value="admin">Admin</Select.Option>
                    <Select.Option value="analyst">Analyst</Select.Option>
                  </Select>
                </Form.Item>
              </Form>
            </Modal>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}

export default SettingsPage;