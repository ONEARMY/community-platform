export interface UserExportLogEntry {
  id: number;
  createdAt: string;
  rowCount: number;
  exportedBy: { id: number; displayName: string } | null;
}

export interface UserExportOption {
  id: number;
  displayName: string;
}
