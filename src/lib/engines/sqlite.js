import { lazy } from 'react';

export const sqliteTools = {
  'sqlite-playground': { Component: lazy(() => import('@/components/tools/workspaces/SqliteWorkspace')) },
};
