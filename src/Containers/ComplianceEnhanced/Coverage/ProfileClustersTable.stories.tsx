import type { Meta, StoryObj } from '@storybook/react-vite';
import { Flex } from '@patternfly/react-core';

import { getTableUIState } from 'utils/getTableUIState';
import {
    CURRENT_DATETIME,
    PROFILE_NAME,
    scanHealthByCluster,
    scanStats,
    scanStatsBefore,
} from '../../../mockEntry/mockData';

import ProfileClustersTable, { ClusterScanHealthLabel } from './ProfileClustersTable';
import ProfileClustersTableBefore from './ProfileClustersTableBefore';

const paginationStub = {
    page: 1,
    perPage: 10,
    setPage: () => {},
    setPerPage: () => {},
} as never;

const getSortParamsStub = (() => undefined) as never;

function tableState(data: typeof scanStats) {
    return getTableUIState({
        isLoading: false,
        data,
        error: undefined,
        searchFilter: {},
    });
}

const meta: Meta<typeof ProfileClustersTable> = {
    title: 'ComplianceEnhanced/Coverage/ProfileClustersTable',
    component: ProfileClustersTable,
};

export default meta;
type Story = StoryObj<typeof ProfileClustersTable>;

// Proposed fix (ROX-35712): all 6 clusters retained, with the new Scan status column.
// Click the Failed / Incomplete / Stale labels to open the error popovers.
export const ProposedScanStatusColumn: Story = {
    args: {
        currentDatetime: CURRENT_DATETIME,
        pagination: paginationStub,
        profileClustersResultsCount: scanStats.length,
        profileName: PROFILE_NAME,
        scanHealthByCluster,
        tableState: tableState(scanStats),
        getSortParams: getSortParamsStub,
        onClearFilters: () => {},
    },
};

// Same as above with the root-cause popover already open on the failed cluster
export const ProposedWithPopoverOpen: Story = {
    args: {
        ...ProposedScanStatusColumn.args,
        scanHealthByCluster: {
            ...scanHealthByCluster,
            'c-3': { ...scanHealthByCluster['c-3'], isPopoverOpenByDefault: true },
        },
    },
};

// Current behavior: clusters with failed/timed-out/stale scans are silently
// dropped from the view — only 3 of 6 clusters remain, with no indication.
export const CurrentBehaviorClustersDropped: StoryObj<typeof ProfileClustersTableBefore> = {
    render: () => (
        <ProfileClustersTableBefore
            currentDatetime={CURRENT_DATETIME}
            pagination={paginationStub}
            profileClustersResultsCount={scanStatsBefore.length}
            profileName={PROFILE_NAME}
            tableState={tableState(scanStatsBefore)}
            getSortParams={getSortParamsStub}
            onClearFilters={() => {}}
        />
    ),
};

// The four scan-health label states on their own
export const ScanStatusLabels: StoryObj = {
    render: () => (
        <Flex spaceItems={{ default: 'spaceItemsMd' }} className="pf-v6-u-p-lg">
            <ClusterScanHealthLabel
                clusterName="prod-eu-west-1"
                health={{ status: 'COMPLETE', errors: [], lastSuccessfulScanTime: null }}
            />
            <ClusterScanHealthLabel
                clusterName="prod-ap-south-1"
                health={scanHealthByCluster['c-3']}
            />
            <ClusterScanHealthLabel
                clusterName="staging-eu-central"
                health={scanHealthByCluster['c-4']}
            />
            <ClusterScanHealthLabel
                clusterName="dev-sandbox-01"
                health={scanHealthByCluster['c-5']}
            />
        </Flex>
    ),
};
