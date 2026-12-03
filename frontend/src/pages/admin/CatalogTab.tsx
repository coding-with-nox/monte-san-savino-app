import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { api } from "../../lib/api";
import { Language, t } from "../../lib/i18n";
import SectionCard from "../../components/SectionCard";
import CsvImportCard from "../../components/CsvImportCard";
import ModelMoveCard from "../../components/ModelMoveCard";
import MissingModelsCard from "./MissingModelsCard";
import LevelUpReportCard from "./LevelUpReportCard";
import { useConfirm } from "../../components/ConfirmDialog";
import useToast from "../../components/useToast";
import type { AdminData } from "./useAdminData";
import { ActionButton, TipIconButton } from "../../components/ActionButton";

type Level = { id: string; name: string; sortOrder?: number | null };

export default function CatalogTab({ language, data }: { language: Language; data: AdminData }) {
  const { events, categories, models, eventName, ensureModels, refreshModels, refresh } = data;
  const { confirm, node: confirmNode } = useConfirm(language);
  const [levels, setLevels] = useState<Level[]>([]);
  const [newLevelName, setNewLevelName] = useState("");
  const [newLevelSortOrder, setNewLevelSortOrder] = useState("");
  // Event shared by the medals, special awards and judges imports (step 10).
  const [importEventId, setImportEventId] = useState("");
  const toast = useToast();

  // Lookup tables load only when the catalog tab is first opened. Failures degrade to an empty list.
  async function loadLevels() {
    try { setLevels(await api<Level[]>("/admin/levels")); } catch { setLevels([]); }
  }
  useEffect(() => {
    ensureModels();
    void loadLevels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moveTargets = useMemo(
    () => categories.map((c) => ({ id: c.id, name: `${c.name} (${eventName(c.eventId)})` })),
    [categories, eventName]
  );

  /** Catalog errors: entry still referenced (IN_USE) or duplicate name (NAME_TAKEN) get a readable message. */
  function catalogError(err: any) {
    if (err?.code === "IN_USE") toast.error(t(language, "adminCatalogInUse"));
    else if (err?.code === "NAME_TAKEN") toast.error(t(language, "adminCatalogNameTaken"));
    else toast.error(err?.message ?? String(err));
  }

  async function createLevel() {
    if (!newLevelName.trim()) return;
    try {
      await api("/admin/levels", {
        method: "POST",
        body: JSON.stringify({ name: newLevelName.trim(), sortOrder: newLevelSortOrder ? Math.trunc(Number(newLevelSortOrder)) : undefined })
      });
      setNewLevelName(""); setNewLevelSortOrder("");
      await loadLevels();
    } catch (err: any) {
      catalogError(err);
    }
  }
  async function deleteLevel(id: string) {
    if (!(await confirm(t(language, "confirmDelete")))) return;
    try {
      await api(`/admin/levels/${id}`, { method: "DELETE" });
      await loadLevels();
    } catch (err: any) {
      catalogError(err);
    }
  }

  return (
    <Stack spacing={2}>
      <Box data-tour="admin-move">
      <ModelMoveCard
        language={language}
        models={models}
        categories={moveTargets}
        onMoved={() => { void refreshModels(); }}
      />
      </Box>
      <MissingModelsCard
        language={language}
        events={events}
        categories={categories}
        models={models}
        onChanged={() => { void refreshModels(); }}
      />
      <Box data-tour="admin-import" sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <CsvImportCard
        language={language}
        title={`${t(language, "importTitle")}: ${t(language, "importLevels")}`}
        help={t(language, "importHelpLevels")}
        endpoint="/admin/import/levels"
        onImported={loadLevels}
      />
      <CsvImportCard
        language={language}
        title={`${t(language, "importTitle")}: ${t(language, "importClasses")}`}
        help={t(language, "importHelpClasses")}
        endpoint="/admin/import/classes"
        events={events}
        onImported={() => { void refresh(); }}
      />
      <CsvImportCard
        language={language}
        title={`${t(language, "importTitle")}: ${t(language, "importPreviousResults")}`}
        help={t(language, "importHelpPreviousResults")}
        endpoint="/admin/import/previous-results"
      />
      <FormControl size="small" sx={{ maxWidth: 360 }}>
        <InputLabel id="catalog-import-event">{t(language, "awardsSelectEvent")}</InputLabel>
        <Select labelId="catalog-import-event" value={importEventId} label={t(language, "awardsSelectEvent")} onChange={(e) => setImportEventId(e.target.value)}>
          {events.map((ev) => <MenuItem key={ev.id} value={ev.id}>{ev.name}</MenuItem>)}
        </Select>
      </FormControl>
      <CsvImportCard
        language={language}
        title={`${t(language, "importTitle")}: ${t(language, "importMedals")}`}
        help={t(language, "importHelpMedals")}
        endpoint="/admin/import/medals"
        eventId={importEventId}
      />
      <CsvImportCard
        language={language}
        title={`${t(language, "importTitle")}: ${t(language, "importHonors")}`}
        help={t(language, "importHelpHonors")}
        endpoint="/admin/import/honors"
        eventId={importEventId}
      />
      <CsvImportCard
        language={language}
        title={`${t(language, "importTitle")}: ${t(language, "importJury")}`}
        help={t(language, "importHelpJury")}
        endpoint="/admin/import/jury"
        eventId={importEventId}
      />
      </Box>
      <LevelUpReportCard language={language} events={events} />
      <SectionCard tourId="admin-levels" title={t(language, "adminLevelsTitle")}>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} alignItems="center" flexWrap="wrap" useFlexGap>
          <TextField size="small" label={t(language, "adminLevelName")} value={newLevelName} onChange={(e) => setNewLevelName(e.target.value)} />
          <TextField size="small" label={t(language, "adminLevelSortOrder")} type="number" value={newLevelSortOrder} onChange={(e) => setNewLevelSortOrder(e.target.value)} sx={{ width: 120 }} />
          <ActionButton tip={t(language, "tipLevelAdd")} variant="contained" size="small" onClick={createLevel} disabled={!newLevelName.trim()}>
            {t(language, "adminLevelsAddButton")}
          </ActionButton>
        </Stack>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{t(language, "adminLevelName")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t(language, "adminLevelSortOrder")}</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {levels.map((lvl) => (
                <TableRow key={lvl.id}>
                  <TableCell>{lvl.name}</TableCell>
                  <TableCell>{lvl.sortOrder ?? "-"}</TableCell>
                  <TableCell align="right">
                    <TipIconButton tip={t(language, "tipLevelDelete")} aria-label={`${t(language, "actionDelete")} ${lvl.name}`} size="small" color="error" onClick={() => deleteLevel(lvl.id)}>
                      <DeleteIcon fontSize="small" />
                    </TipIconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </SectionCard>

      {confirmNode}
      {toast.node}
    </Stack>
  );
}
