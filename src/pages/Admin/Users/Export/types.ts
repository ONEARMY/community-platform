export interface UserExportLogEntry {
  id: number;
  createdAt: string;
  rowCount: number;
  exportedBy: { displayName: string; username: string | null } | null;
}

export interface UserExportOption {
  id: number;
  displayName: string;
}
