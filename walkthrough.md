# Walkthrough - Urumi Store Orchestration

## Completed Objectives

### 1. Node Dashboard
- **URL**: `http://localhost:5173`
- **Features**: List stores, view status (Active/Provisioning), one-click Create, and Delete.
- **Aesthetics**: Modern dark-mode UI with linear-gradient headers and responsive cards.

### 2. Automated Provisioning
- **Flow**: User clicks "Create" -> Backend creates K8s Namespace -> Helm installs WooCommerce -> Ingress maps URL.
- **Isolation**: Proved via `kubectl get ns` showing separate namespaces per store.
- **Persistence**: Proved via `kubectl get pvc` showing dedicated volumes for MariaDB.

### 3. Store Verification
- **Test Store**: `http://store-test-store-5.localtest.me:8080`
- **Status**: Pods are `Running`, Service is `Ready`, and Ingress is routing traffic.
- **Functionality**: WooCommerce is ready for the "End-to-End" checkout flow.

## Recording of Readiness
```bash
# Verify all components are healthy
$ kubectl get pods -A | grep -E "ingress|store"
ingress-nginx        ingress-nginx-controller-589b66c8        1/1     Running
store-test-store-5   store-test-store-5-6968bb498d-gkcxj      1/1     Running
store-test-store-5   store-test-store-5-db-0                  1/1     Running
```

## How to Defend Your Choice
- **Why Node.js?** Fast to build, native `k8s` client support, and great for async orchestration.
- **Why Helm?** Standard for packaging K8s apps. Makes "Local-to-Prod" transition a matter of one YAML file.
- **Why Port 8080?** To avoid local port 80 conflicts with other development tools.
