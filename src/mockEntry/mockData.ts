import type {
    ComplianceCheckStatusCount,
    ComplianceClusterOverallStats,
    ComplianceProfileSummary,
} from 'services/ComplianceCommon';
import type { ClusterScanHealth } from 'Containers/ComplianceEnhanced/Coverage/ProfileClustersTable';

export const PROFILE_NAME = 'ocp4-pci-dss-4-0';
export const CURRENT_DATETIME = new Date('2026-07-14T09:40:00Z');

function makeStandard(shortName: string, version: string) {
    return { name: shortName, version, description: '', provider: '', shortName };
}

export const pciProfile: ComplianceProfileSummary = {
    name: PROFILE_NAME,
    productType: 'Platform',
    description:
        'Ensures PCI-DSS v4 related security configuration settings are applied for the OpenShift Container Platform.',
    title: 'PCI-DSS v4 Control Baseline for Red Hat OpenShift Container Platform 4',
    ruleCount: 234,
    profileVersion: '4.0.0',
    standards: [makeStandard('PCI-DSS', '4.0.0')],
    operatorKind: 'PROFILE',
};

export const profiles: ComplianceProfileSummary[] = [
    {
        ...pciProfile,
        name: 'ocp4-cis',
        title: 'CIS Red Hat OpenShift Container Platform Benchmark',
        profileVersion: '1.7.0',
        standards: [makeStandard('CIS-OCP', '1.7.0')],
    },
    {
        ...pciProfile,
        name: 'ocp4-cis-node',
        title: 'CIS Red Hat OpenShift Container Platform Benchmark (Node)',
        profileVersion: '1.7.0',
        productType: 'Node',
        standards: [makeStandard('CIS-OCP', '1.7.0')],
    },
    pciProfile,
    {
        ...pciProfile,
        name: 'ocp4-pci-dss-node-4-0',
        title: 'PCI-DSS v4 Control Baseline for Red Hat OpenShift - Node level',
        productType: 'Node',
    },
];

function checkStats(pass: number, fail: number, manual: number, error = 0) {
    const stats: ComplianceCheckStatusCount[] = [
        { status: 'PASS', count: pass },
        { status: 'FAIL', count: fail },
        { status: 'MANUAL', count: manual },
    ];
    if (error > 0) {
        stats.push({ status: 'ERROR', count: error });
    }
    return stats;
}

// All 6 clusters, as retained by the proposed fix
export const scanStats: ComplianceClusterOverallStats[] = [
    {
        cluster: { clusterId: 'c-1', clusterName: 'prod-eu-west-1' },
        checkStats: checkStats(210, 12, 6),
        clusterErrors: [],
        lastScanTime: '2026-07-14T09:05:00Z',
    },
    {
        cluster: { clusterId: 'c-2', clusterName: 'prod-us-east-1' },
        checkStats: checkStats(200, 22, 6),
        clusterErrors: [],
        lastScanTime: '2026-07-14T09:04:00Z',
    },
    {
        cluster: { clusterId: 'c-3', clusterName: 'prod-ap-south-1' },
        checkStats: checkStats(168, 54, 6),
        clusterErrors: [],
        lastScanTime: '2026-07-13T21:02:00Z',
    },
    {
        cluster: { clusterId: 'c-4', clusterName: 'staging-eu-central' },
        checkStats: checkStats(129, 19, 8, 4),
        clusterErrors: [],
        lastScanTime: '2026-07-14T09:12:00Z',
    },
    {
        cluster: { clusterId: 'c-5', clusterName: 'dev-sandbox-01' },
        checkStats: checkStats(158, 64, 6),
        clusterErrors: [],
        lastScanTime: '2026-07-13T22:35:00Z',
    },
    {
        cluster: { clusterId: 'c-6', clusterName: 'mgmt-hub-01' },
        checkStats: checkStats(219, 3, 6),
        clusterErrors: [],
        lastScanTime: '2026-07-14T09:06:00Z',
    },
];

// Current behavior: unhealthy clusters are silently dropped — only 3 remain
export const scanStatsBefore: ComplianceClusterOverallStats[] = scanStats.filter((s) =>
    ['c-1', 'c-2', 'c-6'].includes(s.cluster.clusterId)
);

export const scanHealthByCluster: Record<string, ClusterScanHealth> = {
    'c-1': { status: 'COMPLETE', errors: [], lastSuccessfulScanTime: null },
    'c-2': { status: 'COMPLETE', errors: [], lastSuccessfulScanTime: null },
    'c-3': {
        status: 'FAILED',
        errors: [
            'Scanner pod could not be scheduled: 0/12 nodes are available: Too many pods',
            'Sensor rejected 2 check results during sync: scan not found for result',
        ],
        lastSuccessfulScanTime: '2026-07-13T21:02:00Z',
        detail: 'Last known result — Jul 13, 21:02 UTC',
    },
    'c-4': {
        status: 'INCOMPLETE',
        errors: ['Node scan timed out on 2 of 5 nodes: DONE phase not reached within 30m'],
        lastSuccessfulScanTime: '2026-07-14T09:12:00Z',
        detail: '3 of 5 node scans reported',
    },
    'c-5': {
        status: 'STALE',
        errors: [
            'No results received from cluster for 11 hours; scan schedule expected results 10 hours ago',
        ],
        lastSuccessfulScanTime: '2026-07-13T22:35:00Z',
        detail: 'No results received for 11 hours',
    },
    'c-6': { status: 'COMPLETE', errors: [], lastSuccessfulScanTime: null },
};
