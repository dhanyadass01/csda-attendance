# Student Attendance Management System

A complete React + Vite attendance management application for 43 students. It stores attendance, OD details, activities, and certificates in browser LocalStorage. No database or authentication is required.

## Features

- Dashboard cards and Recharts visualizations
- Separate Forenoon and Afternoon attendance
- Present, Absent, and OD statuses with OD details and file upload
- Bulk attendance actions and editable saved records
- 90-day attendance calculation with OD counted as effective attendance
- Student activity and certificate management
- Weekly and monthly individual reports
- Weekly and monthly whole-class reports
- Print, PDF, and CSV export
- Responsive light UI for desktop, tablet, and mobile
- LocalStorage persistence using the required keys

## Installation

1. Extract the ZIP file.
2. Open the project folder in VS Code or a terminal.
3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL shown in the terminal, normally `http://localhost:5173`.

## Production Build

```bash
npm run build
npm run preview
```

## LocalStorage Keys

- `students`
- `attendanceRecords`
- `studentActivities`
- `uploadedCertificates`
- `applicationSettings`

## Upload Notes

PDF, JPG, JPEG, and PNG are accepted. Because browser LocalStorage has a limited quota, each file is restricted to 2.5 MB. Smaller optimized files are recommended.

## Attendance Formula

Each session contributes `0.5` day. OD is included as effective attendance.

```text
Effective Present Days = Present Days + OD Days
Attendance Percentage = (Effective Present Days / Total Working Days) × 100
```

The default academic period is 90 working days. Weekly and monthly reports use actual saved session records from the selected date range.

## Security Dependency Update

This project pins dependency versions instead of using broad caret ranges so that `npm install` does not silently pull vulnerable major/minor releases.

Security-related versions used in v1.0.1:

- `jspdf` 4.2.1
- `jspdf-autotable` 5.0.8
- `dompurify` 3.4.12 through npm `overrides`
- `react-router-dom` 6.30.4

When replacing an older installation, remove the old dependency tree and lock file before reinstalling.

### Windows PowerShell

```powershell
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue
npm cache verify
npm install
npm audit
npm run dev
```

### macOS or Linux

```bash
rm -rf node_modules package-lock.json
npm cache verify
npm install
npm audit
npm run dev
```

Avoid running `npm audit fix --force` on the older project because it can perform breaking major-version upgrades without updating the source code.
