import React from "react";
import { Menu, Dropdown, Avatar } from "antd";
import { UserOutlined } from "@ant-design/icons";

const menu = (
  <Menu>
    <Menu.Item key="profile">Profile</Menu.Item>
    <Menu.Item key="password">Change password</Menu.Item>
    <Menu.Item key="settings">Settings</Menu.Item>
    <Menu.Divider />
    <Menu.Item key="logout">Logout</Menu.Item>
  </Menu>
);

export default function TopBar() {
  return (
    <div style={{
      background: "#232b3a",
      height: 56,
      display: "flex",
      alignItems: "center",
      padding: "0 24px",
      justifyContent: "space-between"
    }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <img src="/vite.svg" alt="Logo" style={{ height: 32, marginRight: 16 }} />
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 20, letterSpacing: 1 }}>CTI Platform</span>
        <div style={{ marginLeft: 32 }}>
          <a href="/" style={{ color: "#fff", marginRight: 24 }}>Link</a>
          <a href="/network" style={{ color: "#fff", marginRight: 24 }}>Network</a>
          <a href="/dpi" style={{ color: "#fff", marginRight: 24 }}>DPI</a>
          <a href="/security" style={{ color: "#fff", marginRight: 24 }}>Security</a>
          <a href="/application" style={{ color: "#fff" }}>Application</a>
        </div>
      </div>
      <Dropdown overlay={menu} placement="bottomRight">
        <Avatar style={{ backgroundColor: "#87d068" }} icon={<UserOutlined />} />
      </Dropdown>
    </div>
  );
}