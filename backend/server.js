const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const k8s = require('@kubernetes/client-node');
const { exec } = require('child_process');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = 4000;

const kc = new k8s.KubeConfig();
kc.loadFromDefault();
const k8sApi = kc.makeApiClient(k8s.CoreV1Api);

app.get('/api/stores', async (req, res) => {
    try {
        const response = await k8sApi.listNamespace();
        const namespaces = response.body ? response.body.items : (response.items || []);
        const stores = [];

        for (const ns of namespaces) {
            if (ns.metadata.labels && ns.metadata.labels['heritage'] === 'urumi-platform') {
                stores.push({
                    name: ns.metadata.name,
                    status: ns.status.phase,
                    createdAt: ns.metadata.creationTimestamp,
                    url: `http://${ns.metadata.name}.localtest.me:8080`,
                    type: ns.metadata.labels['store-type'] || 'WooCommerce'
                });
            }
        }
        res.json(stores);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to list stores' });
    }
});

app.post('/api/stores', async (req, res) => {
    const { name, type = 'woocommerce' } = req.body;

    if (!name) return res.status(400).json({ error: 'Name is required' });

    const isProd = process.env.NODE_ENV === 'production';
    const valuesFile = isProd ? 'values-prod.yaml' : 'values-local.yaml';
    const nsName = `store-${name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

    try {
        await k8sApi.createNamespace({
            body: {
                metadata: {
                    name: nsName,
                    labels: {
                        'heritage': 'urumi-platform',
                        'store-type': type
                    }
                }
            }
        }).catch(err => {
            if (err.response && err.response.statusCode === 409) {
                console.log(`NS ${nsName} exists`);
            } else {
                throw err;
            }
        });

        const chart = path.join(__dirname, '../charts/store-woocommerce');
        const cmd = `helm upgrade --install ${nsName} "${chart}" -n ${nsName} -f "${path.join(chart, valuesFile)}" --set ingress.host=${nsName}.localtest.me`;

        exec(cmd, (error, stdout) => {
            if (error) {
                console.error(`Helm error: ${error.message}`);
                return;
            }
            console.log(`Helm: ${stdout}`);
        });

        res.status(201).json({
            message: 'Deploying...',
            store: {
                name: nsName,
                status: 'Provisioning',
                url: `http://${nsName}.localtest.me:8080`
            }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed' });
    }
});

app.delete('/api/stores/:name', async (req, res) => {
    try {
        await k8sApi.deleteNamespace(req.params.name);
        res.json({ message: 'Deleted' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed' });
    }
});

app.listen(PORT, () => {
    console.log(`Server on ${PORT}`);
});
