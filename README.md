# Pattex Upload Data API

Node.js backend (Express + Mongoose) for uploading Excel/CSV files into MongoDB.

## Setup

```bash
npm install
npm start
```

Server runs at **http://localhost:5012** (or the port you set in `PORT`).

## Database

- **Connection:** MongoDB Atlas (connection string in `server.js`)
- **Database name:** `pattex`
- **Collections:** `inventories`, `revenues`, `buyboxes`, `marketings`, `targets`

## API Endpoints (Postman)

All endpoints expect **POST** with **form-data** and key **`file`** (type: **File**).

| Endpoint | Description |
|----------|-------------|
| `POST http://localhost:5012/api/upload/inventory` | Upload to inventory collection |
| `POST http://localhost:5012/api/upload/revenue`  | Upload to revenue collection  |
| `POST http://localhost:5012/api/upload/buybox`   | Upload to buybox collection   |
| `POST http://localhost:5012/api/upload/marketing` | Upload to marketing collection |
| `POST http://localhost:5012/api/upload/targets` | Upload to targets collection |

### Using Postman

1. **Method:** POST  
2. **URL:** e.g. `http://localhost:5012/api/upload/inventory`  
3. **Body:** select **form-data**  
4. **Key:** type `file` and change the type from **Text** to **File**  
5. **Value:** click **Select Files** and choose your `.csv` or `.xlsx` file  
6. Send the request  

### Success response

```json
{
  "success": true,
  "message": "Successfully uploaded 42 record(s) to inventory.",
  "count": 42
}
```

Supported file types: **.csv**, **.xlsx**, **.xls** (max 10 MB).
