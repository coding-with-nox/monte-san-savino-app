import React, { useCallback, useEffect, useState } from "react";
import { Box, Chip, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { api } from "../lib/api";
import { Language, t } from "../lib/i18n";
import { ActionButton } from "./ActionButton";

/** One row of GET /awards/monitoring/:eventId. Carries no exhibitor identity. */
export type MonitoringRow = {
  categoryId: string; categoryName: string; status: string;
  totalModels: number; scoredModels: number; percentComplete: number;
  totalJudges: number; completedJudges: number;
};

type Props = {
  language: Language;
  events: { id: string; name: string }[];
  eventId: string;
  onEventChange: (eventId: string) => void;
  /** Changing it reloads the rows (e.g. after a category was reopened). */
  refreshKey?: number;
  headerActions?: React.ReactNode;
  renderRowActions?: (row: MonitoringRow) => React.ReactNode;
};

/** Judge progress per class of an event (GET /awards/monitoring/:eventId). Shared by Admin and the jury president. */
export default function JudgeMonitoring({ language, events, eventId, onEventChange, refreshKey, headerActions, renderRowActions }: Props) {
  const [rows, setRows] = useState<MonitoringRow[]>([]);

  const load = useCallback(async (id: string) => {
    if (!id) { setRows([]); return; }
    try {
      setRows(await api<MonitoringRow[]>(`/awards/monitoring/${encodeURIComponent(id)}`));
    } catch { setRows([]); }
  }, []);

  useEffect(() => { void load(eventId); }, [load, eventId, refreshKey]);

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel>{t(language, "adminJudgeEventPlaceholder")}</InputLabel>
          <Select
            value={eventId}
            label={t(language, "adminJudgeEventPlaceholder")}
            onChange={(e) => onEventChange(e.target.value)}
          >
            {events.map((ev) => <MenuItem key={ev.id} value={ev.id}>{ev.name}</MenuItem>)}
          </Select>
        </FormControl>
        <ActionButton tip={t(language, "tipMonitorRefresh")} size="small" variant="outlined" onClick={() => load(eventId)} disabled={!eventId}>
          {t(language, "adminRefreshButton")}
        </ActionButton>
        {headerActions}
      </Stack>

      {rows.map((cat) => (
        <Box key={cat.categoryId} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1.5 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
            <Typography variant="subtitle2">{cat.categoryName}</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                size="small"
                label={cat.status === "closed" ? t(language, "adminCategoryClosed") : t(language, "adminCategoryOpen")}
                color={cat.status === "closed" ? "default" : "success"}
              />
              {renderRowActions?.(cat)}
            </Stack>
          </Stack>
          <Stack direction="row" spacing={2}>
            <Typography variant="body2" color="text.secondary">
              {t(language, "judgePercentComplete")}: {cat.percentComplete}% ({cat.scoredModels}/{cat.totalModels})
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t(language, "judgeCompletedCount")}: {cat.completedJudges}/{cat.totalJudges}
            </Typography>
          </Stack>
          <Box sx={{ mt: 0.5, height: 6, bgcolor: "grey.200", borderRadius: 3 }}>
            <Box sx={{ height: 6, bgcolor: cat.status === "closed" ? "grey.500" : "primary.main", borderRadius: 3, width: `${cat.percentComplete}%` }} />
          </Box>
        </Box>
      ))}
      {rows.length === 0 && eventId && (
        <Typography variant="body2" color="text.secondary">{t(language, "adminNoData")}</Typography>
      )}
    </Stack>
  );
}
