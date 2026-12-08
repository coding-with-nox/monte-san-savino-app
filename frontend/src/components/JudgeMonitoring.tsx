import React, { useCallback, useEffect, useState } from "react";
import { Box, Chip, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { api } from "../lib/api";
import { Language, t } from "../lib/i18n";
import { ActionButton } from "./ActionButton";

/** One assigned judge of a class. Name only, never the email. */
export type MonitoringJudge = {
  judgeId: string; name: string; votedModels: number; totalModels: number; completed: boolean;
};

/** One row of GET /awards/monitoring/:eventId. Carries no exhibitor identity. */
export type MonitoringRow = {
  categoryId: string; categoryName: string; levelName?: string | null; status: string;
  totalModels: number; scoredModels: number; percentComplete: number;
  totalJudges: number; completedJudges: number;
  judges?: MonitoringJudge[];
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
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);

  const load = useCallback(async (id: string) => {
    if (!id) { setRows([]); return; }
    try {
      setRows(await api<MonitoringRow[]>(`/awards/monitoring/${encodeURIComponent(id)}`));
    } catch { setRows([]); }
  }, []);

  useEffect(() => { void load(eventId); }, [load, eventId, refreshKey]);

  const isAllVoted = (cat: MonitoringRow) => cat.totalJudges > 0 && cat.completedJudges >= cat.totalJudges;
  // Classes without models have nothing to judge: they would only read "all judges voted".
  const judgedRows = rows.filter((cat) => cat.totalModels > 0);
  const visibleRows = onlyIncomplete ? judgedRows.filter((cat) => !isAllVoted(cat)) : judgedRows;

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
        <ActionButton
          tip={t(language, "tipMonitorOnlyIncomplete")}
          size="small"
          variant={onlyIncomplete ? "contained" : "outlined"}
          aria-pressed={onlyIncomplete}
          onClick={() => setOnlyIncomplete((v) => !v)}
          disabled={!eventId}
        >
          {t(language, "judgeOnlyIncomplete")}
        </ActionButton>
        {headerActions}
      </Stack>

      {visibleRows.map((cat) => {
        const missing = (cat.judges ?? []).filter((j) => !j.completed);
        return (
          <Box key={cat.categoryId} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography variant="subtitle2">{cat.categoryName}</Typography>
                {cat.levelName && <Chip size="small" variant="outlined" label={cat.levelName} />}
              </Stack>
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
            {isAllVoted(cat) ? (
              <Chip size="small" color="success" variant="outlined" label={t(language, "judgeAllVoted")} sx={{ mt: 1 }} />
            ) : missing.length > 0 && (
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                <Typography variant="body2" color="text.secondary">{t(language, "judgeMissingHeading")}:</Typography>
                {missing.map((j) => (
                  <Chip key={j.judgeId} size="small" color="warning" variant="outlined" label={`${j.name}: ${j.votedModels}/${j.totalModels}`} />
                ))}
              </Stack>
            )}
            <Box sx={{ mt: 0.5, height: 6, bgcolor: "grey.200", borderRadius: 3 }}>
              <Box sx={{ height: 6, bgcolor: cat.status === "closed" ? "grey.500" : "primary.main", borderRadius: 3, width: `${cat.percentComplete}%` }} />
            </Box>
          </Box>
        );
      })}
      {rows.length === 0 && eventId && (
        <Typography variant="body2" color="text.secondary">{t(language, "adminNoData")}</Typography>
      )}
      {rows.length > 0 && visibleRows.length === 0 && (
        <Typography variant="body2" color="text.secondary">{t(language, "judgeNoIncompleteClasses")}</Typography>
      )}
    </Stack>
  );
}
