import { useRef, useState } from 'react';
import { Link } from 'react-router-dom-v5-compat';
import {
    Button,
    Divider,
    Flex,
    FlexItem,
    Label,
    Pagination,
    Popover,
    Toolbar,
    ToolbarContent,
    ToolbarItem,
} from '@patternfly/react-core';
import {
    CheckCircleIcon,
    ExclamationCircleIcon,
    ExclamationTriangleIcon,
    HistoryIcon,
} from '@patternfly/react-icons';
import { InnerScrollContainer, Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';

import TbodyUnified from 'Components/TableStateTemplates/TbodyUnified';
import type { UseURLPaginationResult } from 'hooks/useURLPagination';
import useURLSearch from 'hooks/useURLSearch';
import type { UseURLSortResult } from 'hooks/useURLSort';
import type { ComplianceClusterOverallStats } from 'services/ComplianceCommon';
import type { TableUIState } from 'utils/getTableUIState';
import { getPercentage } from 'utils/mathUtils';

import { CHECK_STATUS_QUERY } from './compliance.coverage.constants';
import { coverageClusterDetailsPath } from './compliance.coverage.routes';
import { getStatusCounts, getTimeDifferenceAsPhrase } from './compliance.coverage.utils';
import ComplianceProgressBar from './components/ComplianceProgressBar';
import ProfilesTableToggleGroup from './components/ProfilesTableToggleGroup';
import StatusCountIcon from './components/StatusCountIcon';
import useScanConfigRouter from './hooks/useScanConfigRouter';

export type ClusterScanHealthStatus = 'COMPLETE' | 'FAILED' | 'INCOMPLETE' | 'STALE';

export type ClusterScanHealth = {
    status: ClusterScanHealthStatus;
    errors: string[];
    lastSuccessfulScanTime: string | null; // ISO 8601 date string
    detail?: string;
    // mock-only: render the error popover open (for screenshots); remove in the real implementation
    isPopoverOpenByDefault?: boolean;
};

const scanHealthLabelProps = {
    COMPLETE: { color: 'green', icon: <CheckCircleIcon />, text: 'Complete' },
    FAILED: { color: 'red', icon: <ExclamationCircleIcon />, text: 'Failed' },
    INCOMPLETE: { color: 'yellow', icon: <ExclamationTriangleIcon />, text: 'Incomplete' },
    STALE: { color: 'grey', icon: <HistoryIcon />, text: 'Stale' },
} as const;

type ClusterScanHealthLabelProps = {
    clusterName: string;
    health: ClusterScanHealth;
};

export function ClusterScanHealthLabel({ clusterName, health }: ClusterScanHealthLabelProps) {
    const triggerRef = useRef<HTMLSpanElement>(null);
    const [isPopoverVisible, setIsPopoverVisible] = useState(
        health.isPopoverOpenByDefault ?? false
    );
    const { color, icon, text } = scanHealthLabelProps[health.status];
    const hasDetails = health.status !== 'COMPLETE';

    const label = (
        <span ref={triggerRef} data-testid={`scan-health-${health.status.toLowerCase()}`}>
            <Label color={color} icon={icon} style={hasDetails ? { cursor: 'pointer' } : undefined}>
                {text}
            </Label>
        </span>
    );

    if (!hasDetails) {
        return label;
    }

    return (
        <>
            {label}
            <Popover
                triggerRef={triggerRef}
                position="right"
                isVisible={isPopoverVisible}
                shouldOpen={() => setIsPopoverVisible(true)}
                shouldClose={() => setIsPopoverVisible(false)}
                animationDuration={0}
                alertSeverityVariant={health.status === 'FAILED' ? 'danger' : 'warning'}
                headerContent={`Scan ${text.toLowerCase()}`}
                headerIcon={icon}
                bodyContent={
                    <Flex direction={{ default: 'column' }} spaceItems={{ default: 'spaceItemsSm' }}>
                        <FlexItem>
                            {clusterName} — reported by the Compliance Operator
                        </FlexItem>
                        {health.errors.length > 0 && (
                            <FlexItem>
                                <ul style={{ margin: 0, paddingLeft: '16px' }}>
                                    {health.errors.map((error) => (
                                        <li key={error}>{error}</li>
                                    ))}
                                </ul>
                            </FlexItem>
                        )}
                        {health.lastSuccessfulScanTime && (
                            <FlexItem>
                                Last successful scan:{' '}
                                {new Date(health.lastSuccessfulScanTime).toUTCString()}. Last known
                                results are retained until a newer scan completes.
                            </FlexItem>
                        )}
                    </Flex>
                }
                footerContent={
                    <Flex spaceItems={{ default: 'spaceItemsMd' }}>
                        <Button variant="link" isInline>
                            View last known results
                        </Button>
                        <Button variant="link" isInline>
                            Cluster details
                        </Button>
                    </Flex>
                }
            />
        </>
    );
}

export type ProfileClustersTableProps = {
    currentDatetime: Date;
    pagination: UseURLPaginationResult;
    profileClustersResultsCount: number;
    profileName: string;
    scanHealthByCluster?: Record<string, ClusterScanHealth>;
    tableState: TableUIState<ComplianceClusterOverallStats>;
    getSortParams: UseURLSortResult['getSortParams'];
    onClearFilters: () => void;
};

function ProfileClustersTable({
    currentDatetime,
    pagination,
    profileClustersResultsCount,
    profileName,
    scanHealthByCluster,
    tableState,
    getSortParams,
    onClearFilters,
}: ProfileClustersTableProps) {
    const { generatePathWithScanConfig } = useScanConfigRouter();
    const { searchFilter } = useURLSearch();
    const { page, perPage, setPage, setPerPage } = pagination;

    function isComplianceStatusFiltered() {
        return CHECK_STATUS_QUERY in searchFilter;
    }

    function shouldDisableIcon(statuses) {
        const statusFilter = searchFilter[CHECK_STATUS_QUERY];
        if (!statusFilter) {
            return false;
        }
        return !statuses.some((status) => statusFilter.includes(status));
    }

    return (
        <>
            <Toolbar>
                <ToolbarContent>
                    <ToolbarItem>
                        <ProfilesTableToggleGroup activeToggle="clusters" />
                    </ToolbarItem>
                    <ToolbarItem variant="pagination" align={{ default: 'alignEnd' }}>
                        <Pagination
                            itemCount={profileClustersResultsCount}
                            page={page}
                            perPage={perPage}
                            onSetPage={(_, newPage) => setPage(newPage)}
                            onPerPageSelect={(_, newPerPage) => setPerPage(newPerPage)}
                        />
                    </ToolbarItem>
                </ToolbarContent>
            </Toolbar>
            <Divider />
            <InnerScrollContainer>
                <Table>
                    <Thead>
                        <Tr>
                            <Th sort={getSortParams('Cluster')} modifier="fitContent" width={10}>
                                Cluster
                            </Th>
                            <Th modifier="fitContent">Last scanned</Th>
                            <Th
                                modifier="fitContent"
                                info={{
                                    tooltip:
                                        'Health of the latest Compliance Operator scan for this cluster. Clusters with failed, incomplete, or stale scans keep their last known results.',
                                }}
                            >
                                Scan status
                            </Th>
                            <Th modifier="fitContent">Pass status</Th>
                            <Th modifier="fitContent">Fail status</Th>
                            <Th modifier="fitContent">Manual status</Th>
                            <Th modifier="fitContent">Other status</Th>
                            <Th
                                modifier="fitContent"
                                width={10}
                                info={{
                                    tooltip:
                                        'Compliance is calculated as the percentage of passing checks out of the total checks. Compliance cannot be calculated when status filters are applied.',
                                }}
                            >
                                Compliance
                            </Th>
                        </Tr>
                    </Thead>
                    <TbodyUnified
                        tableState={tableState}
                        colSpan={8}
                        errorProps={{
                            title: 'There was an error loading profile clusters',
                        }}
                        emptyProps={{
                            message:
                                'If you have recently created a scan schedule, please wait a few minutes for the results to become available.',
                        }}
                        filteredEmptyProps={{ onClearFilters }}
                        renderer={({ data }) => (
                            <Tbody>
                                {data.map((clusterInfo) => {
                                    const {
                                        cluster: { clusterId, clusterName },
                                        lastScanTime,
                                        checkStats,
                                        clusterErrors,
                                    } = clusterInfo;
                                    const scanHealth: ClusterScanHealth = scanHealthByCluster?.[
                                        clusterId
                                    ] ?? {
                                        status: clusterErrors.length > 0 ? 'FAILED' : 'COMPLETE',
                                        errors: clusterErrors,
                                        lastSuccessfulScanTime: null,
                                    };
                                    const {
                                        passCount,
                                        failCount,
                                        manualCount,
                                        otherCount,
                                        totalCount,
                                    } = getStatusCounts(checkStats);
                                    const passPercentage = getPercentage(passCount, totalCount);
                                    const progressBarId = `progress-bar-${clusterId}`;
                                    const lastScanTimeAsPhrase = getTimeDifferenceAsPhrase(
                                        lastScanTime,
                                        currentDatetime
                                    );

                                    return (
                                        <Tr key={clusterId}>
                                            <Td dataLabel="Cluster" modifier="fitContent">
                                                <Link
                                                    to={generatePathWithScanConfig(
                                                        coverageClusterDetailsPath,
                                                        {
                                                            clusterId,
                                                            profileName,
                                                        }
                                                    )}
                                                >
                                                    {clusterName}
                                                </Link>
                                            </Td>
                                            <Td dataLabel="Last scanned" modifier="fitContent">
                                                {lastScanTimeAsPhrase}
                                            </Td>
                                            <Td dataLabel="Scan status" modifier="fitContent">
                                                <ClusterScanHealthLabel
                                                    clusterName={clusterName}
                                                    health={scanHealth}
                                                />
                                            </Td>
                                            <Td dataLabel="Pass status" modifier="fitContent">
                                                <StatusCountIcon
                                                    text="check"
                                                    status="pass"
                                                    count={passCount}
                                                    disabled={shouldDisableIcon(['Pass'])}
                                                />
                                            </Td>
                                            <Td dataLabel="Fail status" modifier="fitContent">
                                                <StatusCountIcon
                                                    text="check"
                                                    status="fail"
                                                    count={failCount}
                                                    disabled={shouldDisableIcon(['Fail'])}
                                                />
                                            </Td>
                                            <Td dataLabel="Manual status" modifier="fitContent">
                                                <StatusCountIcon
                                                    text="check"
                                                    status="manual"
                                                    count={manualCount}
                                                    disabled={shouldDisableIcon(['Manual'])}
                                                />
                                            </Td>
                                            <Td dataLabel="Other status" modifier="fitContent">
                                                <StatusCountIcon
                                                    text="check"
                                                    status="other"
                                                    count={otherCount}
                                                    disabled={shouldDisableIcon([
                                                        'Error',
                                                        'Info',
                                                        'Not Applicable',
                                                        'Inconsistent',
                                                        'Unset Check Status',
                                                    ])}
                                                />
                                            </Td>
                                            <Td dataLabel="Compliance">
                                                <ComplianceProgressBar
                                                    ariaLabel={`${clusterName} compliance percentage`}
                                                    isDisabled={isComplianceStatusFiltered()}
                                                    passPercentage={passPercentage}
                                                    progressBarId={progressBarId}
                                                    tooltipText={`${passCount} / ${totalCount} checks are passing for this cluster`}
                                                />
                                                {scanHealth.detail && (
                                                    <div
                                                        style={{
                                                            fontSize: '12px',
                                                            color: 'var(--pf-t--global--text--color--subtle, #6a6e73)',
                                                        }}
                                                    >
                                                        {scanHealth.detail}
                                                    </div>
                                                )}
                                            </Td>
                                        </Tr>
                                    );
                                })}
                            </Tbody>
                        )}
                    />
                </Table>
            </InnerScrollContainer>
        </>
    );
}

export default ProfileClustersTable;
