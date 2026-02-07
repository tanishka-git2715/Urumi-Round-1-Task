# Urumi Store Orchestrator (Round 1)

A Kubernetes-native platform to provision ecommerce stores (WooCommerce) on-demand.

## Prerequisites
- Docker Desktop
- `kind` (Kubernetes in Docker)
- `helm`
- `kubectl`
- Node.js (for running the dashboard/backend locally)

## Local Setup

### 1. Create the Cluster
```powershell
kind create cluster --config kind-config.yaml
```

### 2. Install Ingress Controller
```powershell
kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml
```

### 3. Start the Backend (Orchestrator)
```powershell
cd backend
npm install
npm run dev
```

### 4. Start the Dashboard
```powershell
cd dashboard
npm install
npm run dev
```

## Creating a Store
1. Open the Dashboard (usually http://localhost:5173).
2. Enter a store name (e.g., `my-store`).
3. Click "Create New Store".
4. Wait for the status to show "Ready".
5. Access the store at `http://store-my-store.localtest.me:8080`.

### Production Deployment
For details on deploying this to a real VPS/Cloud environment, see the [Production Deployment Guide](deployment-guide.md).

It covers:
- Setting up **K3s** on a VPS.
- Configuring **SSL** with Cert-Manager.
- Using production-grade **StorageClasses**.
- Deploying the `charts/store-woocommerce` chart with custom values (e.g., `helm install <store-name> ./charts/store-woocommerce -f values-prod.yaml`).

## Isolation & Security
- **Namespaces**: Each store is isolated at the namespace level.
- **Resources**: Default CPU/Memory limits are set in `values.yaml` to prevent resource exhaustion.
- **Secrets**: Database passwords are stored in Kubernetes Secrets.
