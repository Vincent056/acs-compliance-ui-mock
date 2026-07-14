import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { CompatRouter } from 'react-router-dom-v5-compat';
import type { Preview } from '@storybook/react-vite';

import '../src/css.imports';

const preview: Preview = {
    decorators: [
        (Story) => (
            <MemoryRouter
                initialEntries={[
                    '/main/compliance/coverage/profiles/ocp4-pci-dss-4-0/clusters',
                ]}
            >
                <CompatRouter>
                    <Story />
                </CompatRouter>
            </MemoryRouter>
        ),
    ],
};

export default preview;
