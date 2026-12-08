import React, { useState } from "react";
import {
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import GroupIcon from "@mui/icons-material/Group";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import { api } from "../../lib/api";
import { Language, t } from "../../lib/i18n";
import SectionCard from "../../components/SectionCard";
import PageSkeleton from "../../components/PageSkeleton";
import { useConfirm } from "../../components/ConfirmDialog";
import { SectionErrors, useSections } from "./useSections";
import type { AdminData } from "./useAdminData";
import { ActionButton, TipIconButton } from "../../components/ActionButton";

export type AcademyCourse = {
  id: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  location: string | null;
  maxSeats: number;
  seatsLeft: number;
  seatsTaken: number;
  active: boolean;
  eventId: string | null;
  eventName: string | null;
};

export type CourseRegistration = {
  id: string;
  userId: string;
  phone: string | null;
  createdAt: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
};

type CourseForm = {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  maxSeats: string;
  eventId: string;
  active: boolean;
};

const EMPTY_FORM: CourseForm = {
  name: "", description: "", startDate: "", endDate: "", location: "", maxSeats: "10", eventId: "", active: true
};

const csvCell = (value: string | null | undefined) => `"${String(value ?? "").replace(/"/g, '""')}"`;

/** Registrations as CSV (same columns as the list, `;` separated for spreadsheets). */
export function registrationsToCsv(rows: CourseRegistration[]): string {
  const header = ["email", "firstName", "lastName", "phone", "createdAt"].map(csvCell).join(";");
  const lines = rows.map((r) => [r.email, r.firstName, r.lastName, r.phone, r.createdAt].map(csvCell).join(";"));
  return [header, ...lines].join("\r\n");
}

export default function CoursesTab({ language, data }: { language: Language; data: AdminData }) {
  const { events } = data;
  const { confirm, node: confirmNode } = useConfirm(language);
  const [courses, setCourses] = useState<AcademyCourse[]>([]);
  const [form, setForm] = useState<CourseForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [registrations, setRegistrations] = useState<CourseRegistration[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { loading, errors, reload } = useSections(language, () => [
    { titleKey: "adminCoursesTitle", run: async () => setCourses(await api<AcademyCourse[]>("/admin/academy/courses")) }
  ]);

  const set = <K extends keyof CourseForm>(key: K, value: CourseForm[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError(null);
  }

  function edit(course: AcademyCourse) {
    setEditingId(course.id);
    setError(null);
    setForm({
      name: course.name,
      description: course.description ?? "",
      startDate: course.startDate ?? "",
      endDate: course.endDate ?? "",
      location: course.location ?? "",
      maxSeats: String(course.maxSeats),
      eventId: course.eventId ?? "",
      active: course.active
    });
  }

  const payload = () => ({
    name: form.name.trim(),
    description: form.description.trim() || null,
    startDate: form.startDate || null,
    endDate: form.endDate || null,
    location: form.location.trim() || null,
    maxSeats: Number.parseInt(form.maxSeats, 10),
    eventId: form.eventId || null,
    active: form.active
  });

  async function save() {
    setError(null);
    try {
      if (editingId) {
        await api(`/admin/academy/courses/${editingId}`, { method: "PUT", body: JSON.stringify(payload()) });
      } else {
        await api("/admin/academy/courses", { method: "POST", body: JSON.stringify(payload()) });
      }
      resetForm();
      await reload();
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function remove(course: AcademyCourse) {
    if (!(await confirm(t(language, "confirmDelete")))) return;
    await api(`/admin/academy/courses/${course.id}`, { method: "DELETE" });
    if (selectedId === course.id) setSelectedId(null);
    await reload();
  }

  async function showRegistrations(courseId: string) {
    setSelectedId(courseId);
    setRegistrations(await api<CourseRegistration[]>(`/admin/academy/courses/${courseId}/registrations`));
  }

  function exportCsv() {
    const blob = new Blob([`﻿${registrationsToCsv(registrations)}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `academy-${selectedId ?? "course"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const selected = courses.find((c) => c.id === selectedId) ?? null;

  return (
    <Stack spacing={2}>
      <SectionErrors language={language} errors={errors} onRetry={() => void reload()} />
      {loading && <PageSkeleton variant="table" />}
      {!loading && (
        <SectionCard tourId="admin-courses" title={t(language, "adminCoursesTitle")}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField label={t(language, "adminCourseName")} value={form.name} onChange={(e) => set("name", e.target.value)} fullWidth />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label={t(language, "adminCourseDescription")} value={form.description} onChange={(e) => set("description", e.target.value)} fullWidth />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField label={t(language, "coursesLocation")} value={form.location} onChange={(e) => set("location", e.target.value)} fullWidth />
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField label={t(language, "adminCourseStart")} type="date" value={form.startDate} fullWidth
                InputLabelProps={{ shrink: true }} onChange={(e) => set("startDate", e.target.value)} />
            </Grid>
            <Grid item xs={6} md={3}>
              <TextField label={t(language, "adminCourseEnd")} type="date" value={form.endDate} fullWidth
                InputLabelProps={{ shrink: true }} onChange={(e) => set("endDate", e.target.value)} />
            </Grid>
            <Grid item xs={6} md={2}>
              <TextField label={t(language, "adminCourseMaxSeats")} type="number" value={form.maxSeats} fullWidth
                inputProps={{ min: 1 }} onChange={(e) => set("maxSeats", e.target.value)} />
            </Grid>
            <Grid item xs={6} md={3}>
              <FormControl fullWidth>
                <InputLabel>{t(language, "adminCourseEvent")}</InputLabel>
                <Select value={form.eventId} label={t(language, "adminCourseEvent")} onChange={(e) => set("eventId", e.target.value)}>
                  <MenuItem value="">{t(language, "adminCourseEventNone")}</MenuItem>
                  {events.map((ev) => (
                    <MenuItem key={ev.id} value={ev.id}>{ev.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <Stack direction="row" spacing={1} alignItems="center">
                <FormControlLabel
                  control={<Checkbox checked={form.active} onChange={(e) => set("active", e.target.checked)} />}
                  label={t(language, "adminCourseActive")}
                />
                <ActionButton tip={editingId ? t(language, "tipCourseSave") : t(language, "tipCourseCreate")} variant="contained"
                  disabled={!form.name.trim() || !Number.parseInt(form.maxSeats, 10)} onClick={save}>
                  {editingId ? t(language, "adminCourseSave") : t(language, "adminCourseCreate")}
                </ActionButton>
                {editingId && (
                  <ActionButton tip={t(language, "coursesCancel")} variant="text" onClick={resetForm}>{t(language, "coursesCancel")}</ActionButton>
                )}
              </Stack>
            </Grid>
          </Grid>
          {error && <Typography color="error" variant="body2" sx={{ mt: 1 }}>{error}</Typography>}
          <List dense sx={{ mt: 2 }}>
            {courses.map((c) => (
              <ListItem key={c.id} disableGutters
                secondaryAction={
                  <Stack direction="row" spacing={0.5}>
                    <TipIconButton tip={t(language, "tipCourseRegistrations")} aria-label={`${t(language, "adminCourseRegistrations")} ${c.name}`} size="small" onClick={() => showRegistrations(c.id)}>
                      <GroupIcon fontSize="small" />
                    </TipIconButton>
                    <TipIconButton tip={t(language, "tipCourseEdit")} aria-label={`${t(language, "actionEdit")} ${c.name}`} size="small" onClick={() => edit(c)}>
                      <EditIcon fontSize="small" />
                    </TipIconButton>
                    <TipIconButton tip={t(language, "tipCourseDelete")} aria-label={`${t(language, "actionDelete")} ${c.name}`} size="small" color="error" onClick={() => remove(c)}>
                      <DeleteIcon fontSize="small" />
                    </TipIconButton>
                  </Stack>
                }>
                <ListItemText
                  primary={c.name}
                  secondary={[
                    [c.startDate, c.endDate].filter(Boolean).join(" — "),
                    c.location,
                    c.active ? null : t(language, "adminCourseInactive"),
                    `${t(language, "adminCourseSeatsTaken")}: ${c.seatsTaken}/${c.maxSeats}`,
                    c.eventName ? `${t(language, "adminCourseEvent")}: ${c.eventName}` : null
                  ].filter(Boolean).join(" · ")}
                />
              </ListItem>
            ))}
          </List>
          {selected && (
            <Stack spacing={1} sx={{ mt: 2 }} data-testid="course-registrations">
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="subtitle1">{`${t(language, "adminCourseRegistrations")}: ${selected.name}`}</Typography>
                <ActionButton tip={t(language, "tipCourseExport")} variant="outlined" startIcon={<FileDownloadIcon />}
                  disabled={registrations.length === 0} onClick={exportCsv}>
                  {t(language, "adminCourseExportCsv")}
                </ActionButton>
              </Stack>
              {registrations.length === 0 && <Typography variant="body2">{t(language, "adminCourseNoRegistrations")}</Typography>}
              <List dense>
                {registrations.map((r) => (
                  <ListItem key={r.id} disableGutters>
                    <ListItemText
                      primary={[r.firstName, r.lastName].filter(Boolean).join(" ") || r.email}
                      secondary={[r.email, r.phone].filter(Boolean).join(" · ")}
                    />
                  </ListItem>
                ))}
              </List>
            </Stack>
          )}
        </SectionCard>
      )}
      {confirmNode}
    </Stack>
  );
}
