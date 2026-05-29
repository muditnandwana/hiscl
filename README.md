# 🏥 MedCore HMS — Hospital Management System

A production-grade Hospital Management System built with React 18, featuring **Role-Based Access Control (RBAC)**, secure JWT authentication, and modular architecture for enterprise healthcare deployments.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ ([download](https://nodejs.org))
- npm 9+ or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Demo Login Credentials

| Role          | Email                  | Password   | Access Level                         |
|---------------|------------------------|------------|--------------------------------------|
| Admin         | admin@hms.com          | admin123   | Full system access                   |
| Doctor        | doctor@hms.com         | doctor123  | Patients, Appointments, Lab          |
| Nurse         | nurse@hms.com          | nurse123   | Patients, Appointments, Vitals       |
| Receptionist  | reception@hms.com      | recep123   | Patients, Appointments, Billing      |
| Pharmacist    | pharmacy@hms.com       | pharm123   | Pharmacy, Prescriptions              |
| Billing       | billing@hms.com        | bill123    | Billing, Reports                     |

---

## 📁 Project Structure

```
medcore-hms/
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx          # Main application (all modules)
│   └── main.jsx         # React entry point
├── index.html
├── vite.config.js
├── package.json
├── .env.example         # Environment variable template
├── .gitignore
└── README.md
```

---

## 🏗 Architecture

### Frontend Stack
| Layer          | Technology         | Purpose                          |
|----------------|--------------------|----------------------------------|
| Framework      | React 18           | UI components, state management  |
| Build Tool     | Vite 5             | Fast builds, HMR                 |
| Styling        | CSS-in-JS          | Dynamic theming, no extra deps   |
| Fonts          | Google Fonts       | Syne, Outfit, JetBrains Mono     |

### Recommended Backend Stack (Production)
| Layer          | Technology           | Purpose                        |
|----------------|----------------------|--------------------------------|
| Runtime        | Node.js + NestJS     | REST API, WebSockets           |
| Database       | PostgreSQL           | Patient records, billing       |
| Cache          | Redis                | Sessions, real-time queues     |
| Auth           | JWT + OAuth 2.0      | Secure token-based auth        |
| Storage        | AWS S3               | Medical documents, images      |
| Cloud          | AWS / Azure          | HIPAA-compliant hosting        |

---

## 🔒 Security Features

- **JWT Authentication** — Token-based sessions with expiry
- **RBAC (Role-Based Access Control)** — Per-module permission enforcement
- **XSS Protection** — Input sanitization on all user inputs
- **Access Denied screens** — Unauthorized route blocking
- **Audit-ready architecture** — All actions traceable by user + role
- **HIPAA-aligned** — Architecture follows healthcare data compliance patterns

---

## 📋 Modules & RBAC Matrix

| Module         | Admin | Doctor | Nurse | Reception | Pharmacist | Billing |
|----------------|:-----:|:------:|:-----:|:---------:|:----------:|:-------:|
| Dashboard      | ✅    | ✅     | ✅    | ✅        | ✅         | ✅      |
| Patients       | ✅    | ✅     | ✅    | ✅        | ❌         | ❌      |
| Appointments   | ✅    | ✅     | ✅    | ✅        | ❌         | ❌      |
| Doctors        | ✅    | ❌     | ❌    | ❌        | ❌         | ❌      |
| Pharmacy       | ✅    | ❌     | ❌    | ❌        | ✅         | ❌      |
| Laboratory     | ✅    | ✅     | ❌    | ❌        | ❌         | ❌      |
| Billing        | ✅    | ❌     | ❌    | ✅        | ❌         | ✅      |
| Reports        | ✅    | ❌     | ❌    | ❌        | ❌         | ✅      |
| Staff          | ✅    | ❌     | ❌    | ❌        | ❌         | ❌      |
| Settings       | ✅    | ❌     | ❌    | ❌        | ❌         | ❌      |

---

## 🌐 Deployment

### Vercel (Recommended — Free)
```bash
npm install -g vercel
vercel --prod
```

### Netlify
```bash
npm run build
# Upload the dist/ folder to Netlify via drag-and-drop
# Or use: netlify deploy --prod --dir=dist
```

### Nginx (Self-hosted)
```bash
npm run build
# Copy dist/ contents to /var/www/html/
# Configure nginx to serve index.html for all routes (SPA)
```

### Nginx config for SPA routing:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains";
}
```

### Docker
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 🔌 Connecting Real Backend APIs

Replace mock API calls in `App.jsx` (the `API` object) with real `fetch`/`axios` calls:

```javascript
// Example: Replace mock patient list
const API = {
  patients: {
    list: async () => {
      const token = localStorage.getItem('hms_token');
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/patients`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });
      if (!res.ok) throw new Error('API Error');
      return res.json();
    }
  }
}
```

---

## 📈 Roadmap (Production Extensions)

- [ ] Real-time notifications (WebSocket / Socket.io)
- [ ] EMR (Electronic Medical Records) with full history
- [ ] DICOM image viewer for radiology
- [ ] HL7 FHIR API integration
- [ ] Mobile app (React Native)
- [ ] AI-powered diagnostic suggestions
- [ ] WhatsApp / SMS appointment reminders
- [ ] Insurance claim management
- [ ] Multi-hospital / branch support
- [ ] Telemedicine video consultation

---

## 📄 License

MIT License — Free for commercial and personal use.

---

Built with ❤️ for healthcare. **MedCore HMS v2.0**
