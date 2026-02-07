# Production Deployment Guide (VPS + K3s)

This guide explains how to migrate the Urumi Orchestrator from local development (Kind) to a production VPS.

## 1. Server Setup
1.  **Rent a VPS**: Get an Ubuntu 22.04 LTS server (at least 2 vCPUs, 4GB RAM).
2.  **Point Domain**: Point your domain (e.g., `orchestrator.yourdomain.com`) and a wildcard A record (`*.yourdomain.com`) to your VPS IP.
3.  **Install K3s**:
    ```bash
    curl -sfL https://get.k3s.io | sh -
    export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
    ```

## 2. Infrastructure Setup
1.  **Install Helm**: `curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash`
2.  **Install NGINX Ingress**:
    ```bash
    helm upgrade --install ingress-nginx ingress-nginx \
      --repo https://kubernetes.github.io/ingress-nginx \
      --namespace ingress-nginx --create-namespace
    ```
3.  **Install Cert-Manager (for SSL)**:
    ```bash
    helm upgrade --install cert-manager jetstack/cert-manager \
      --namespace cert-manager --create-namespace \
      --set installCRDs=true
    ```

## 3. Deploy Platform
1.  **Deployment**: Push your backend and dashboard code to a registry (DockerHub/GHCR).
2.  **Backend Config**: Update `server.js` to use the correct domain suffix and port 80/443 instead of 8080.
3.  **Provisioning**: When creating stores, the orchestrator will now use:
    ```bash
    helm upgrade --install <name> ./charts/store-woocommerce \
      -f ./charts/store-woocommerce/values-prod.yaml \
      --set ingress.host=<name>.yourdomain.com
    ```

## 4. Why this is Production Ready
- **Auto-SSL**: Cert-manager automatically handles Let's Encrypt certificates.
- **Redundancy**: `replicaCount: 2` in `values-prod.yaml` ensures zero downtime during pod restarts.
- **Persistent Storage**: Uses a cloud StorageClass (like EBS or DigitalOcean block storage).
- **Security**: RBAC roles limit the orchestrator's power to ONLY the store namespaces.
