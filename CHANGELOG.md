# Changelog

## 1.0.1 — Security dependency update

- Updated `jspdf` from the vulnerable 2.x range to exact version `4.2.1`.
- Updated `jspdf-autotable` to exact version `5.0.8`.
- Updated jsPDF imports to the current named-export API.
- Pinned `dompurify` to `3.4.12` using npm overrides.
- Pinned `react-router-dom` to secure React-18-compatible version `6.30.4`.
- Removed broad caret dependency ranges to prevent silent vulnerable upgrades.
- Added clean reinstall and audit instructions to the README.
