# CTI-LLM Admin Project

A full-stack Cyber Threat Intelligence platform featuring a React frontend, Node.js backend, MongoDB database, and Ollama for local LLM inference—all containerized using Docker Compose.

## Features

- **Frontend:** React app with tailwind CSS, served via Nginx for production
- **Backend:** Node.js API server with Express
- **Database:** MongoDB for persistent storage of threat intelligence data
- **LLM Service:** Ollama for running local language models (e.g., Gemma)
- **Easy orchestration:** All services managed with Docker Compose
- **API Documentation:** Swagger UI for exploring available endpoints
- **User Authentication:** Secure login system with role-based access control
- **Threat Intelligence:** Integration with multiple threat data sources
- **Customizable settings:** API keys management for external services

## Getting Started

### Prerequisites

- [Docker](https://www.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)

### Setup

1. **Clone this repository:**
    ```sh
    git clone https://github.com/yourusername/CTI-LLM.git
    cd CTI-LLM
    ```

2. **Configure Environment Variables:**
    - Copy `.env.example` to `.env` (if provided), or create a `.env` file in the root:
      ```sh
      cp .env.example .env
      ```
    - Edit `.env` with the following required variables:
      ```
      # Backend configuration
      MONGODB_URI=mongodb://mongo:27017/ctiplatform
      PORT=8000
      JWT_SECRET=your_secret_key_here
      
      # Frontend configuration
      REACT_APP_API_URL=http://localhost:8000
      
      # External API keys (optional)
      ABUSEIPDB_KEY=your_key_here
      SHODAN_KEY=your_key_here
      VIRUSTOTAL_KEY=your_key_here
      ALIENVAULT_KEY=your_key_here
      ```

3. **Build and Start All Services:**
    ```sh
    docker-compose up --build
    ```

4. **Access your app:**
    - Frontend: [http://localhost:3000](http://localhost:3000)
    - Backend API: [http://localhost:8000](http://localhost:8000)
    - API Documentation: [http://localhost:8000/api-docs](http://localhost:8000/api-docs)
    - Ollama API: [http://localhost:11435](http://localhost:11435)

### Stopping

```sh
docker-compose down
```

## Project Structure

```
.
├── api/                  # Backend code (Node.js)
│   ├── src/              # Source code
│   │   ├── controllers/  # API controllers
│   │   ├── models/       # Mongoose models
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   ├── config/       # Configuration files
│   │   └── app.js        # Express app setup
│   ├── Dataset/          # Sample datasets
│   └── llm/              # LLM integration code
├── UI/                   # React frontend
│   ├── src/              # React components and logic
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable UI components
│   │   ├── api/          # API client functions
│   │   └── hooks/        # Custom React hooks
│   └── public/           # Static assets
├── .env                  # Environment variables
├── docker-compose.yml    # Service definitions
└── README.md
```

## Customization

- **Preloading LLM models:** By default, the Ollama container pulls the `gemma3` model. Edit the `entrypoint` in `docker-compose.yml` to preload a different model.
- **Database:** MongoDB data is persisted in the `mongodata` Docker volume.
- **Secrets:** For production, do not store sensitive keys in `.env`—use a secrets manager.
- **User Management:** Initial admin user can be created via the API or directly in MongoDB.
- **API Rate Limiting:** Configured in `app.js`, adjust as needed for your environment.

## Troubleshooting

- **Frontend API errors:** Make sure `REACT_APP_API_URL` in `.env` matches your backend's URL.
- **MongoDB connection:** Ensure the `MONGODB_URI` matches your `db` service setup.
- **Ollama issues:** Check Ollama logs (`docker-compose logs ollama`) and model availability.
- **Authentication problems:** Verify your JWT_SECRET is set properly in environment variables.
- **API access denied:** Ensure user roles and permissions are configured correctly.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

---

**Enjoy your local CTI-LLM admin stack!**
---

## Provenance and omitted data

This folder was imported from `haobui25/cti-llm` (snapshot of `main`, commit `b358d318`, 2025-09-01) as the LLM-based
CTI admin platform of MMT-CTI (NATWORK). The git history was not carried over.

Two large sample datasets are not included. Provide your own and import them with the `mongoimport` commands in `command`:

- `api/Dataset/honeypot/log_session.json` (honeypot sessions, about 37 MB)
- `api/Dataset/mmt/alerts_mmt.json` (MMT alerts, about 11 MB)

Copy your keys into a `.env` file (never commit it): `MONGODB_URI`, `ABUSEIPDB_KEY`, `OLLAMA_API_URL`, `JWT_SECRET`, `OPENROUTER_API_KEY`.
