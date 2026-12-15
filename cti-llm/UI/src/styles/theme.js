// theme.js - Import in your main.jsx
export const theme = {
  token: {
    colorPrimary: '#0071e3',
    borderRadius: 10,
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", sans-serif',
    fontSize: 14,
    colorBgContainer: '#ffffff',
    colorBgElevated: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    boxShadowSecondary: '0 3px 6px rgba(0,0,0,0.07)',
  },
  components: {
    Button: {
      controlHeight: 36,
      controlHeightLG: 44,
      controlHeightSM: 28,
      borderRadius: 18,
      borderRadiusLG: 22,
      borderRadiusSM: 14,
    },
    Card: {
      borderRadiusLG: 16,
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
    },
    Table: {
      borderRadius: 12,
      headerBg: '#f5f5f7',
    },
    Input: {
      borderRadius: 10,
    },
    Select: {
      borderRadius: 10,
    },
    Modal: {
      borderRadiusLG: 16,
    }
  }
};