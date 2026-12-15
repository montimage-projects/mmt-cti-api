import React, { useState } from "react";
import { Modal, Form, Input, Button, message, Alert } from "antd";
import { useAuth } from "../context/AuthContext";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { jwtDecode } from "jwt-decode";

export default function LoginModal({ open, onClose }) {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [error, setError] = useState(null);

  const onFinish = async (values) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (res.ok) {
        // Extract user ID from the token
        try {
          const decoded = jwtDecode(data.token);
          const userId = decoded.id; // JWT stores it as 'id', not '_id'

          login(data.token, userId, data.user?.role);
          message.success("Login successful");
          onClose();
        } catch (err) {
          console.error("Failed to parse token", err);
          setError("Authentication error");
        }
      } else {
        setError(data.error || "Wrong username or password");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      title={null}
      footer={null}
      closable={false}
      maskClosable={false}
      destroyOnClose
      centered
      width={400}
      bodyStyle={{ padding: 0 }}
      className="overflow-hidden rounded-2xl"
    >
      <div className="p-8 bg-gradient-to-b from-blue-50 to-primary-light text-center">
        <img src="/vite.svg" alt="Logo" className="w-16 h-16 mx-auto mb-6" />
        <h2 className="text-2xl font-semibold text-primary-dark mb-2">
          Welcome Back
        </h2>
        <p className="text-secondary mb-8">Sign in to continue to CTI Platform</p>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            className="mb-6 border-0 rounded-xl shadow-sm"
          />
        )}

        <Form onFinish={onFinish} layout="vertical" className="text-left">
          <Form.Item
            name="username"
            rules={[{ required: true, message: "Username is required" }]}
          >
            <Input
              placeholder="Username"
              autoFocus
              prefix={
                <UserOutlined className="text-secondary mr-2" />
              }
              className="rounded-xl h-12 px-4"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: "Password is required" }]}
          >
            <Input.Password
              placeholder="Password"
              prefix={
                <LockOutlined className="text-secondary mr-2" />
              }
              className="rounded-xl h-12 px-4"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="h-12 rounded-xl text-base font-medium"
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
}