# System Design & Tradeoffs (Urumi Round 1)

## 1. Architecture Overview
The system follows a **Cloud-Native Orchestrator** pattern.
- **Frontend**: React + Vite (SPA) for the Node Dashboard.
- **Backend**: Node.js Orchestrator using `@kubernetes/client-node` and `helm` CLI.
- **Infrastructure**: Kubernetes (Kind) with NGINX Ingress Controller.
- **Provisioning**: Helm-based Namespace-per-Store isolation.

## 2. Multi-Tenant Isolation & Guardrails
- **Namespace Isolation**: Each store resides in its own K8s Namespace. This ensures that Secrets, ServiceAccounts, and PVCs are only accessible to that specific store's pods.
- **Resource Limits**: The `store-woocommerce` chart enforces CPU (500m) and Memory (512Mi) limits to prevent "noisy neighbor" scenarios where one store consumes all cluster resources.
- **Storage Isolation**: Each store gets a unique `PersistentVolumeClaim`.

## 3. Idempotency & Failure Handling
- **Idempotency**: The orchestrator uses `helm upgrade --install`. If a provisioning request is sent twice, Helm ensures the existing release is simply updated (or remains unchanged) rather than creating duplicates.
- **Self-Healing**: Kubernetes' `Deployment` and `StatefulSet` ensure that if a WordPress or MariaDB pod crashes, it is automatically restarted.
- **Cleanup Guarantees**: By using `kubectl delete namespace`, we leverage Kubernetes' cascading deletion, ensuring that NO dangling resources (like orphaned PVCs or Secrets) remain after a store is deleted.

## 4. Security Posture
- **Secret Handling**: Sensitive data (DB passwords) are NEVER stored in source code. They are generated and stored in Kubernetes `Secret` objects.
- **RBAC**: The backend uses the default cluster-admin context for this task, but is designed to work with a scoped `ServiceAccount` that only has permissions for `Namespaces`, `Deployments`, and `Helm` operations.
- **Non-Root (Hardening)**: The WordPress and MariaDB images used are standard bitnami/official images which can be further hardened to run as non-root users.

## 5. Horizontal Scaling Plan
- **Platform Components**: The Dashboard and Backend are stateless. They can be scaled to `N` replicas using a standard K8s Deployment.
- **Provisioning Scaling**: For high-volume store creation, we would move the `helm install` logic into a background worker (e.g., Celery or BullMQ) to handle concurrency without blocking the main API thread.
- **Stores**: Individual stores scale their `replicaCount` via the Helm chart as traffic increases.

## 6. Local-to-Prod (The VPS Story)
The transition from local `kind` to a production `k3s` VPS is handled purely via **Helm Values**:
- **Ingress**: Switch `ingress.host` from `*.localtest.me` to a real domain.
- **Storage**: Switch from `local-path` to a cloud-native storage provider (EBS, Longhorn).
- **TLS**: Add `cert-manager` annotations to the Ingress template for automatic SSL.
- **Secrets**: In production, we would use `ExternalSecrets` to pull passwords from AWS Secrets Manager or Vault.
