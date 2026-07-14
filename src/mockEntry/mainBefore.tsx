import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { CompatRouter } from 'react-router-dom-v5-compat';
import { Divider } from '@patternfly/react-core';

import 'css.imports';

import useURLPagination from 'hooks/useURLPagination';
import useURLSort from 'hooks/useURLSort';
import { getTableUIState } from 'utils/getTableUIState';
import type {
    ComplianceCheckStatusCount,
    ComplianceClusterOverallStats,
    ComplianceProfileSummary,
} from 'services/ComplianceCommon';

import CoveragesPageHeader from 'Containers/ComplianceEnhanced/Coverage/CoveragesPageHeader';
import ProfileDetailsHeader from 'Containers/ComplianceEnhanced/Coverage/components/ProfileDetailsHeader';
import ScanConfigurationSelect from 'Containers/ComplianceEnhanced/Coverage/components/ScanConfigurationSelect';
import ProfilesToggleGroup from 'Containers/ComplianceEnhanced/Coverage/ProfilesToggleGroup/ProfilesToggleGroup';
import ProfileClustersTableBefore from 'Containers/ComplianceEnhanced/Coverage/ProfileClustersTableBefore';

const PROFILE_NAME = 'ocp4-pci-dss-4-0';
const CURRENT_DATETIME = new Date('2026-07-14T09:40:00Z');

function makeStandard(shortName: string, version: string) {
    return { name: shortName, version, description: '', provider: '', shortName };
}

const pciProfile: ComplianceProfileSummary = {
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

const profiles: ComplianceProfileSummary[] = [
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

function checkStats(pass: number, fail: number, manual: number) {
    const stats: ComplianceCheckStatusCount[] = [
        { status: 'PASS', count: pass },
        { status: 'FAIL', count: fail },
        { status: 'MANUAL', count: manual },
    ];
    return stats;
}

// Today: clusters whose scans failed, timed out, or went stale are dropped from
// this view entirely — only the 3 healthy clusters remain out of 6.
const scanStats: ComplianceClusterOverallStats[] = [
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
        cluster: { clusterId: 'c-6', clusterName: 'mgmt-hub-01' },
        checkStats: checkStats(219, 3, 6),
        clusterErrors: [],
        lastScanTime: '2026-07-14T09:06:00Z',
    },
];

const navStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 20px',
    color: '#c7c7c7',
    fontSize: 14,
};

function Caret() {
    return (
        <svg width="10" height="10" viewBox="0 0 320 512">
            <path
                fill="#8a8d90"
                d="M31.3 192h257.3c17.8 0 26.7 21.5 14.1 34.1L174.1 354.8c-7.8 7.8-20.5 7.8-28.3 0L17.2 226.1C4.6 213.5 13.5 192 31.3 192z"
            />
        </svg>
    );
}

function MockApp() {
    const pagination = useURLPagination(10);
    const { getSortParams } = useURLSort({
        sortFields: ['Cluster'],
        defaultSortOption: { field: 'Cluster', direction: 'asc' },
    });
    const tableState = getTableUIState({
        isLoading: false,
        data: scanStats,
        error: undefined,
        searchFilter: {},
    });

    return (
        <div
            style={{
                display: 'grid',
                gridTemplateColumns: '220px 1fr',
                gridTemplateRows: '48px 1fr',
                width: 1680,
                minHeight: 1050,
                background: '#fff',
            }}
        >
            <div
                style={{
                    gridColumn: '1 / 3',
                    background: '#151515',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 16px',
                    gap: 12,
                    fontFamily: 'RedHatDisplay, RedHatText, sans-serif',
                }}
            >
                <span style={{ fontWeight: 700, fontSize: 15 }}>Red Hat</span>
                <span style={{ fontSize: 15 }}>Advanced Cluster Security for Kubernetes</span>
            </div>
            <div style={{ background: '#151515', paddingTop: 12 }}>
                <div style={navStyle}>Dashboard</div>
                <div style={navStyle}>
                    Network Graph <Caret />
                </div>
                <div style={navStyle}>Violations</div>
                <div style={{ ...navStyle, color: '#fff' }}>
                    Compliance <Caret />
                </div>
                <div style={{ ...navStyle, paddingLeft: 34, background: '#0066cc', color: '#fff' }}>
                    Coverage
                </div>
                <div style={{ ...navStyle, paddingLeft: 34 }}>Schedules</div>
                <div style={navStyle}>
                    Vulnerability Management <Caret />
                </div>
                <div style={navStyle}>
                    Platform Configuration <Caret />
                </div>
            </div>
            <div style={{ minWidth: 0 }}>
                <CoveragesPageHeader />
                <Divider component="div" />
                <div style={{ padding: '16px 24px' }}>
                    <ScanConfigurationSelect
                        isLoading={false}
                        scanConfigs={[]}
                        selectedScanConfigName={undefined}
                        setSelectedScanConfigName={() => {}}
                    />
                </div>
                <ProfilesToggleGroup
                    profileName={PROFILE_NAME}
                    profiles={profiles}
                    handleToggleChange={() => {}}
                />
                <ProfileDetailsHeader
                    isLoading={false}
                    profileDetails={pciProfile}
                    profileName={PROFILE_NAME}
                />
                <ProfileClustersTableBefore
                    currentDatetime={CURRENT_DATETIME}
                    pagination={pagination}
                    profileClustersResultsCount={scanStats.length}
                    profileName={PROFILE_NAME}
                    tableState={tableState}
                    getSortParams={getSortParams}
                    onClearFilters={() => {}}
                />
                <p style={{ padding: '14px 24px', fontSize: 12, color: '#8a8d90' }}>
                    Mock-up for ROX-35712 (current behavior) — prod-ap-south-1, staging-eu-central,
                    and dev-sandbox-01 have been silently dropped from the view after their scans
                    failed, timed out, or went stale. Rendered from ACS UI code, not an actual
                    product screenshot.
                </p>
            </div>
        </div>
    );
}

const container = document.getElementById('root');
if (container) {
    createRoot(container).render(
        <MemoryRouter
            initialEntries={['/main/compliance/coverage/profiles/ocp4-pci-dss-4-0/clusters']}
        >
            <CompatRouter>
                <MockApp />
            </CompatRouter>
        </MemoryRouter>
    );
}
