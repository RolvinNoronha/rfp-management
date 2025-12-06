# AI-Powered RFP Management System

A full-stack web application for managing Requests for Proposals (RFPs) with AI-powered features for parsing natural language, analyzing vendor responses, and comparing proposals.

## Features

- **Natural Language RFP Creation**: Describe procurement needs in plain English, and AI structures it into a formal RFP
- **Vendor Management**: Maintain vendor database with contact information
- **Email Integration**: Send RFPs to vendors via email (AhaSend) and receive responses
- **AI Proposal Parsing**: Automatically extract key information from vendor email responses
- **Smart Comparison**: AI-powered analysis and scoring of vendor proposals with recommendations

## Tech Stack

### Backend

- Node.js with Express
- TypeScript
- PostgreSQL database
- Drizzle ORM
- Google Gemini AI for NLP
- AhaSend for email delivery
- Nodemailer for SMTP

### Frontend

- React with TypeScript
- Vite build tool
- React Router for navigation
- Axios for API calls
- Tailwind CSS for styling
- shadcn/ui components

## Project Structure

```
assignment/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── schema.ts       # Database schema
│   │   │   └── index.ts        # Database connection
│   │   ├── services/
│   │   │   ├── aiService.ts    # Gemini AI integration
│   │   │   └── emailService.ts # Email handling
│   │   ├── routes/
│   │   │   ├── rfpRoutes.ts    # RFP endpoints
│   │   │   ├── vendorRoutes.ts # Vendor endpoints
│   │   │   └── proposalRoutes.ts # Proposal endpoints
│   │   └── index.ts            # Express server
│   ├── drizzle.config.ts
│   ├── tsconfig.json
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── client.ts       # API client
    │   ├── pages/
    │   │   ├── CreateRFP.tsx
    │   │   ├── RFPList.tsx
    │   │   ├── RFPDetails.tsx
    │   │   ├── Comparison.tsx
    │   │   └── VendorList.tsx
    │   ├── types/
    │   │   └── index.ts        # TypeScript types
    │   └── App.tsx
    ├── package.json
    └── vite.config.ts
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- docker
- pnpm (v8 or higher) - Install: `npm install -g pnpm`
- PostgreSQL (v14 or higher)
- Google Gemini API key
- AhaSend account with SMTP credentials (optional for testing)
- ngrok (for email webhook testing)

### 1. Database Setup

```bash
docker pull postgres:14
docker run --name postgres-container -e POSTGRES_USER=admin POSTGRES_PASSWORD=mysecretpassword -d -p 5432:5432 postgres:14
docker exec -it postgres-container bash
psql -U admin --password (it will ask for your password)
CREATE DATABASE rfp_management;
\q

```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
pnpm install

# Create .env file from example
cp .env.example .env

# Edit .env and add your credentials:
# Required:
# - DB_HOST=localhost
# - DB_PORT=5432
# - DB_USER=your_db_user
# - DB_PASSWORD=your_db_password
# - DB_NAME=rfp_management
# - GEMINI_API_KEY=your_gemini_api_key (from https://makersuite.google.com/app/apikey)
#
# Optional (for email features):
# - AHASEND_SMTP_HOST=smtp.ahasend.com
# - AHASEND_SMTP_PORT=587
# - AHASEND_SMTP_USER=your_ahasend_username
# - AHASEND_SMTP_PASSWORD=your_ahasend_password
# - AHASEND_FROM_EMAIL=no-reply@yourdomain.com

# Push database schema
pnpm run db:push

# Start development server
pnpm run dev
```

The backend will run on `http://localhost:3000`

### 3. Frontend Setup

In a new terminal:

```bash
cd frontend

# Install dependencies
pnpm install

# Create .env file (optional)
# Default API URL is http://localhost:3000
# Only create if you need to override:
# echo "VITE_API_BASE_URL=http://localhost:3000" > .env

# Start development server
pnpm run dev
```

The frontend will run on `http://localhost:5173`

Open your browser and navigate to `http://localhost:5173`

## Quick Start (Testing Without Email)

You can test the entire application without setting up email:

1. **Start Backend & Frontend** (in separate terminals):

   ```bash
   # Terminal 1: Backend
   cd backend && pnpm run dev

   # Terminal 2: Frontend
   cd frontend && pnpm run dev
   ```

2. **Open App**: Navigate to `http://localhost:5173`

3. **Add a Vendor**:

   - Click "Vendors" → "Add Vendor"
   - Fill in details and save

4. **Create an RFP**:

   - Click "RFPs" → "Create New RFP"
   - Describe in natural language (see example below)
   - AI will parse and create structured RFP

5. **Submit Test Proposal** (No email needed!):
   - Open the RFP → "View Proposals & Comparison"
   - Click "Submit Test Proposal"
   - Select vendor, paste proposal content
   - AI will parse and score it automatically

## Usage Workflow

### 1. Add Vendors

- Navigate to "Vendors" in the menu
- Click "Add Vendor" and fill in vendor details (name, email, etc.)

### 2. Create an RFP

- Click "Create New RFP" from the home page
- Describe what you want to procure in natural language
- Example: "I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days. We need 20 laptops with 16GB RAM and 15 monitors 27-inch. Payment terms should be net 30, and we need at least 1 year warranty."
- AI will parse and structure this into a formal RFP

### 3. Send RFP to Vendors

- View the RFP details
- Select vendors from the list
- Click "Send RFP" to email them

### 4. Receive Proposals (Two Options)

**Option A: Manual Entry (Recommended for Testing)**

- Go to "View Proposals & Comparison"
- Click "Submit Test Proposal"
- Select a vendor and paste their proposal text
- System will parse it with AI
- **No email setup required!**

**Option B: Real Email (For Production Use)**

- Requires ngrok to expose local server
- Configure AhaSend webhook to point to your ngrok URL
- Vendors reply to the email with their proposals
- Proposals are automatically parsed and stored
- See `SETUP_WEBHOOK_NOW.md` for detailed instructions

### 5. Compare Proposals

- Click "View Proposals & Comparison" on an RFP
- See AI-generated analysis with:
  - Summary of key differences
  - Vendor scores (0-100)
  - Strengths and weaknesses
  - Recommendations on which vendor to choose

## API Endpoints

### RFPs

- `POST /api/rfps/create` - Create RFP from natural language
- `GET /api/rfps` - List all RFPs
- `GET /api/rfps/:id` - Get RFP details
- `POST /api/rfps/:id/send` - Send RFP to vendors
- `GET /api/rfps/:id/proposals` - Get proposals for RFP
- `GET /api/rfps/:id/comparison` - Get AI comparison

### Vendors

- `POST /api/vendors` - Create vendor
- `GET /api/vendors` - List all vendors
- `GET /api/vendors/:id` - Get vendor details
- `PUT /api/vendors/:id` - Update vendor
- `DELETE /api/vendors/:id` - Delete vendor

### Proposals

- `POST /api/proposals/webhook/email` - Receive vendor email (webhook)
- `POST /api/proposals/manual` - Submit proposal manually
- `GET /api/proposals/:id` - Get proposal details

### Testing Email Webhooks (Optional)

Since webhooks require a public URL, use ngrok for local testing:
Create an account in ngrok and get the authtoken and install ngrok for your os (https://ngrok.com/docs/getting-started)

1. **Start ngrok**:

```bash
ngrok config add-authtoken yourauthtoken

ngrok http 3000
```

2. **Copy ngrok URL**: e.g., `https://abc123.ngrok-free.app`
3. **Configure AhaSend**:
   - Go to AhaSend Dashboard → Message Route -> Add a route
   - Add webhook: `https://abc123.ngrok-free.app/api/proposals/webhook/email`
4. **Test**: Send RFP, have vendor reply

## Future Enhancements

- User authentication and multi-user support
- File attachment support for proposals
- Advanced filtering and search
- Export proposals to PDF/Excel
- Real-time notifications
- Audit logging
- Budget tracking and reporting
- Deploy backend to production (removes need for ngrok)
