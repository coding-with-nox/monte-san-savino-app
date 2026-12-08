import React, { useEffect, useState } from "react";
import {
  Box,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import LockResetIcon from "@mui/icons-material/LockReset";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableChartIcon from "@mui/icons-material/TableChart";
import { matchIsValidTel } from "mui-tel-input";
import { api, ApiError } from "../lib/api";
import { downloadAuthenticatedFile } from "../lib/download";
import { Language, t } from "../lib/i18n";
import ActiveSwitch from "../lib/ActiveSwitch";
import { getRole, getUserId, roleAtLeast, type Role } from "../lib/auth";
import ProfileEditSections from "../components/ProfileEditSections";
import PageContainer from "../components/PageContainer";
import EmptyState from "../components/EmptyState";
import PageSkeleton from "../components/PageSkeleton";
import PrintActions from "../components/PrintActions";
import SocialLinks from "../components/SocialLinks";
import { hasInvalidSocial, socialPayload } from "../lib/social";
import { countryName, countryOptions } from "../lib/countries";
import { isValidUsername } from "../lib/username";
import useToast from "../components/useToast";
import { roleLabel } from "../lib/roles";
import { ActionButton, TipIconButton } from "../components/ActionButton";

type User = {
  id: string; email: string; role: string; isActive: boolean;
  seqId?: number | null; username?: string | null; firstName?: string | null; lastName?: string | null;
};
type Event = { id: string; name: string; status: string };

type UserProfile = {
  id: string;
  email: string;
  username?: string | null;
  role: string;
  isActive: boolean;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  city?: string | null;
  emergencyContact?: string | null;
  emergencyContactName?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  website?: string | null;
  patreon?: string | null;
  pinterest?: string | null;
  tiktok?: string | null;
  country?: string | null;
  publicProfile?: boolean | null;
};

interface UsersProps {
  language: Language;
}

const roles: Role[] = ["user", "staff", "judge", "jury_president", "manager", "admin"];

// Roles the current user may assign: admin all, anyone else only roles strictly below their own.
function assignableRoles(me: Role | null): Role[] {
  if (!me) return [];
  if (me === "admin") return roles;
  return roles.filter((r) => !roleAtLeast(r, me));
}

// Non-admins cannot act on users whose role is >= their own (the backend answers 403).
function canManageRole(me: Role | null, target: string): boolean {
  if (!me) return false;
  if (me === "admin") return true;
  return !roleAtLeast(target as Role, me);
}

export default function Users({ language }: UsersProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [exportEventId, setExportEventId] = useState("");
  const [exportingExcel, setExportingExcel] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const toast = useToast();
  const myRole = getRole();
  const myId = getUserId();
  const myAssignableRoles = assignableRoles(myRole);
  const isSelf = (id: string) => !!myId && id === myId;
  const canAct = (u: { id: string; role: string }) => canManageRole(myRole, u.role) && !isSelf(u.id);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [createEmail, setCreateEmail] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState("user");
  const [createCountry, setCreateCountry] = useState("");
  const [createPublic, setCreatePublic] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editProfile, setEditProfile] = useState<UserProfile | null>(null);
  const [editingFields, setEditingFields] = useState(false);
  const [profileForm, setProfileForm] = useState<Partial<UserProfile>>({});
  const [phoneError, setPhoneError] = useState(false);
  const [emergencyPhoneError, setEmergencyPhoneError] = useState(false);

  // Server-side search (name, surname, participant ID, username, email); empty term lists everyone.
  async function load(term: string = search) {
    const q = term.trim();
    setUsers(await api<User[]>(`/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`));
  }

  async function loadEvents() {
    setEvents(await api<Event[]>("/events"));
  }

  // Deep link from the statistics page: /users?open=<userId> opens that user's card.
  useEffect(() => {
    const openId = new URLSearchParams(window.location.search).get("open");
    if (openId) void openEditDialog(openId);
  }, []);

  // Debounced: the first load runs at once, later keystrokes wait for a short pause.
  useEffect(() => {
    const handle = window.setTimeout(() => {
      load(search).catch((err) => toast.error(err.message)).finally(() => setLoading(false));
    }, search ? 300 : 0);
    return () => window.clearTimeout(handle);
  }, [search]);

  useEffect(() => {
    loadEvents().catch((err) => toast.error(err.message));
  }, []);

  // --- Create dialog ---
  function openCreateDialog() {
    setCreateEmail("");
    setCreatePassword("");
    setCreateRole(myAssignableRoles.includes("user") ? "user" : (myAssignableRoles[0] ?? "user"));
    setCreateCountry("");
    setCreatePublic(false);
    setCreateOpen(true);
  }

  async function createUser() {
    setSaving(true);
    try {
      await api("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          email: createEmail.trim(),
          password: createPassword,
          role: createRole,
          country: createCountry || null,
          publicProfile: createPublic
        })
      });
      setCreateOpen(false);
      await load();
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 409) {
        toast.error(t(language, "usersEmailExists"));
      } else {
        toast.error(err.message || "Unable to create user");
      }
    } finally {
      setSaving(false);
    }
  }

  // --- Edit dialog ---
  async function openEditDialog(userId: string) {
    let profile: UserProfile;
    try {
      profile = await api<UserProfile>(`/admin/users/${userId}/profile`);
    } catch (err: any) {
      toast.error(err?.message ?? String(err));
      return;
    }
    setEditProfile(profile);
    setProfileForm({
      username: profile.username,
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone,
      city: profile.city,
      emergencyContact: profile.emergencyContact,
      emergencyContactName: profile.emergencyContactName,
      instagram: profile.instagram,
      facebook: profile.facebook,
      website: profile.website,
      patreon: profile.patreon,
      pinterest: profile.pinterest,
      tiktok: profile.tiktok,
      country: profile.country,
      publicProfile: profile.publicProfile
    });
    setEditingFields(false);
    setPhoneError(false);
    setEmergencyPhoneError(false);
    setEditOpen(true);
  }

  function closeEditDialog() {
    setEditOpen(false);
    setEditProfile(null);
    setEditingFields(false);
    setPhoneError(false);
    setEmergencyPhoneError(false);
  }

  async function updateRole(role: string) {
    if (!editProfile) return;
    try {
      await api(`/admin/users/${editProfile.id}`, { method: "PATCH", body: JSON.stringify({ role }) });
      setEditProfile({ ...editProfile, role });
      await load();
    } catch (err: any) {
      // state is only updated after the API succeeds, so there is nothing to roll back
      toast.error(err?.message ?? String(err));
    }
  }

  async function toggleActive() {
    if (!editProfile) return;
    await toggleUserActive(editProfile.id, editProfile.isActive);
  }

  async function toggleUserActive(userId: string, currentActive: boolean) {
    const newActive = !currentActive;
    try {
      await api(`/admin/users/${userId}`, { method: "PATCH", body: JSON.stringify({ isActive: newActive }) });
      if (editProfile && editProfile.id === userId) {
        setEditProfile({ ...editProfile, isActive: newActive });
      }
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: newActive } : u));
    } catch (err: any) {
      toast.error(err?.message ?? String(err));
    }
  }

  async function resetPassword() {
    if (!editProfile) return;
    try {
      await api<{ emailSent: boolean }>(`/admin/users/${editProfile.id}/reset-password`, { method: "POST" });
      toast.success(t(language, "adminResetEmailSent"));
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 503) {
        toast.error(t(language, "adminResetEmailNotConfigured"));
      } else if (err instanceof ApiError && err.status === 403) {
        toast.error(err.message || t(language, "adminActionForbidden"));
      } else {
        toast.error(err?.message ?? String(err));
      }
    }
  }

  async function saveProfile() {
    if (!editProfile) return;
    if (profileForm.phone && !matchIsValidTel(profileForm.phone)) {
      setPhoneError(true);
      return;
    }
    if (profileForm.emergencyContact && !matchIsValidTel(profileForm.emergencyContact)) {
      setEmergencyPhoneError(true);
      return;
    }
    if (hasInvalidSocial(profileForm)) {
      toast.error(t(language, "profileSocialInvalid"));
      return;
    }
    const username = (profileForm.username ?? "").trim();
    if (username && !isValidUsername(username)) {
      toast.error(t(language, "usernameInvalid"));
      return;
    }
    try {
      await api(`/admin/users/${editProfile.id}/profile`, {
        method: "PUT",
        body: JSON.stringify({
          ...profileForm,
          username: username || null,
          ...socialPayload(profileForm),
          country: profileForm.country || null,
          publicProfile: profileForm.publicProfile ?? false
        })
      });
      setEditingFields(false);
      const updated = await api<UserProfile>(`/admin/users/${editProfile.id}/profile`);
      setEditProfile(updated);
      toast.success(t(language, "adminProfileSaved"));
    } catch (err: any) {
      if (err instanceof ApiError && err.code === "USERNAME_TAKEN") toast.error(t(language, "usernameTaken"));
      else toast.error(err?.message ?? String(err));
    }
  }

  async function exportUsersExcel() {
    if (!exportEventId) {
      toast.info(t(language, "enrollmentsEventSelect"));
      return;
    }
    setExportingExcel(true);
    try {
      await downloadAuthenticatedFile(`/exports/users/by-event/excel?eventId=${encodeURIComponent(exportEventId)}`, `users-by-event-${exportEventId}.xlsx`);
    } catch (err: any) {
      toast.error(err.message || "Export failed");
    } finally {
      setExportingExcel(false);
    }
  }

  async function exportUsersPdf() {
    if (!exportEventId) {
      toast.info(t(language, "enrollmentsEventSelect"));
      return;
    }
    setExportingPdf(true);
    try {
      const html = await api<string>(`/exports/users/by-event/pdf?eventId=${encodeURIComponent(exportEventId)}`);
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
    } catch (err: any) {
      toast.error(err.message || "Export failed");
    } finally {
      setExportingPdf(false);
    }
  }

  return (
    <PageContainer>
      {toast.node}
      <Stack spacing={2}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
          <Typography variant="h4">{t(language, "usersTitle")}</Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" data-tour="users-export">
            <FormControl size="small" sx={{ minWidth: 220 }}>
              <InputLabel>{t(language, "enrollmentsEventSelect")}</InputLabel>
              <Select
                value={exportEventId}
                label={t(language, "enrollmentsEventSelect")}
                onChange={(e) => setExportEventId(e.target.value)}
              >
                <MenuItem value="">-</MenuItem>
                {events.map((event) => (
                  <MenuItem key={event.id} value={event.id}>{event.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <ActionButton
              tip={t(language, "tipUsersExcel")}
              variant="outlined"
              startIcon={<TableChartIcon />}
              onClick={exportUsersExcel}
              disabled={exportingExcel || !exportEventId}
            >
              {exportingExcel ? "..." : "Excel"}
            </ActionButton>
            <ActionButton
              tip={t(language, "tipUsersPdf")}
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={exportUsersPdf}
              disabled={exportingPdf || !exportEventId}
            >
              {exportingPdf ? "..." : "PDF"}
            </ActionButton>
            <ActionButton tip={t(language, "tipUsersNew")} data-tour="users-new" variant="contained" startIcon={<AddIcon />} onClick={openCreateDialog}>
              {t(language, "usersCreateButton")}
            </ActionButton>
          </Stack>
        </Stack>
        <TextField
          size="small"
          label={t(language, "usersSearchLabel")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          inputProps={{ "data-testid": "users-search" }}
          fullWidth
        />
        {loading && <PageSkeleton variant="table" />}
        {!loading && users.length === 0 && (
          <EmptyState title={t(language, "emptyUsersTitle")} />
        )}
        {!loading && (
        <TableContainer data-tour="users-list" component={Paper} variant="outlined">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t(language, "usersRolePlaceholder")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t(language, "usersStatus")}</TableCell>
                <TableCell align="right" sx={{ width: 120 }} />
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} hover sx={{ cursor: "pointer" }} onClick={() => openEditDialog(user.id)}>
                  <TableCell>
                    <Typography fontWeight={600}>{user.email}</Typography>
                    {(user.firstName || user.lastName || user.seqId) && (
                      <Typography variant="body2" color="text.secondary">
                        {[user.firstName, user.lastName].filter(Boolean).join(" ")}{user.seqId ? ` · ID ${user.seqId}` : ""}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell><Chip size="small" label={roleLabel(language, user.role)} /></TableCell>
                  <TableCell>
                    <Box onClick={(e) => e.stopPropagation()}>
                      <ActiveSwitch
                        checked={user.isActive}
                        onChange={() => toggleUserActive(user.id, user.isActive)}
                        disabled={!canAct(user)}
                        tip={t(language, "tipUserActive")}
                        activeLabel={t(language, "adminUserActive")}
                        inactiveLabel={t(language, "adminUserInactive")}
                      />
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                    {/* DYMO labels of this user's models (narrowed by the selected event, when there is one) */}
                    <Box component="span" sx={{ display: "inline-flex", verticalAlign: "middle" }}>
                      <PrintActions language={language} params={{ userId: user.id, eventId: exportEventId || undefined }} showList={false} showLabel={false} />
                    </Box>
                    <TipIconButton tip={t(language, "tipUserView")} aria-label={`${t(language, "actionView")} ${user.email}`} size="small" onClick={(e) => { e.stopPropagation(); openEditDialog(user.id); }} color="secondary">
                      <VisibilityIcon fontSize="small" />
                    </TipIconButton>
                    <TipIconButton tip={t(language, "tipUserEdit")} aria-label={`${t(language, "actionEdit")} ${user.email}`} size="small" onClick={(e) => { e.stopPropagation(); openEditDialog(user.id); }} color="primary">
                      <EditIcon fontSize="small" />
                    </TipIconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        )}
      </Stack>

      {/* Create User Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{t(language, "usersCreateButton")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label={t(language, "usersEmailPlaceholder")}
              value={createEmail}
              onChange={(e) => setCreateEmail(e.target.value)}
              fullWidth
              type="email"
            />
            <TextField
              label={t(language, "usersPasswordPlaceholder")}
              value={createPassword}
              onChange={(e) => setCreatePassword(e.target.value)}
              fullWidth
              type="password"
            />
            <FormControl fullWidth>
              <InputLabel>{t(language, "usersRolePlaceholder")}</InputLabel>
              <Select value={createRole} label={t(language, "usersRolePlaceholder")} onChange={(e) => setCreateRole(e.target.value)}>
                {myAssignableRoles.map((r) => <MenuItem key={r} value={r}>{roleLabel(language, r)}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField
              select
              label={t(language, "profileCountry")}
              value={createCountry}
              onChange={(e) => setCreateCountry(e.target.value)}
              fullWidth
            >
              <MenuItem value="">{t(language, "profileCountryNone")}</MenuItem>
              {countryOptions(language).map((c) => <MenuItem key={c.code} value={c.code}>{c.name}</MenuItem>)}
            </TextField>
            <FormControlLabel
              control={<Switch checked={createPublic} onChange={(e) => setCreatePublic(e.target.checked)} />}
              label={t(language, "profilePublic")}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <ActionButton tip={t(language, "tipDialogCancel")} onClick={() => setCreateOpen(false)}>{t(language, "profileCancelButton")}</ActionButton>
          <ActionButton
            tip={t(language, "tipUsersCreate")}
            variant="contained"
            onClick={createUser}
            disabled={saving || !createEmail.trim() || createPassword.length < 8}
          >
            {saving ? "..." : t(language, "usersCreateButton")}
          </ActionButton>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
  <Dialog
    open={editOpen}
    onClose={closeEditDialog}
    maxWidth="lg"
    fullWidth
    PaperProps={{ sx: { width: "min(1100px, 95vw)" } }}
  >
        {editProfile && (
          <>
            <DialogTitle>{editProfile.email} - {t(language, "usersEditTitle")}</DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 1 }}>
                {/* Role, status, reset password */}
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel>{t(language, "usersRolePlaceholder")}</InputLabel>
                    <Select
                      value={editProfile.role}
                      label={t(language, "usersRolePlaceholder")}
                      onChange={(e) => updateRole(e.target.value)}
                      disabled={!canAct(editProfile)}
                    >
                      {(myAssignableRoles.includes(editProfile.role as Role) ? myAssignableRoles : [...myAssignableRoles, editProfile.role]).map((r) => <MenuItem key={r} value={r}>{roleLabel(language, r)}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <ActiveSwitch
                    checked={editProfile.isActive}
                    onChange={toggleActive}
                    disabled={!canAct(editProfile)}
                    tip={t(language, "tipUserActive")}
                    activeLabel={t(language, "adminUserActive")}
                    inactiveLabel={t(language, "adminUserInactive")}
                  />
                  {canManageRole(myRole, editProfile.role) && (
                    <ActionButton tip={t(language, "tipResetPassword")} variant="outlined" size="small" startIcon={<LockResetIcon />} onClick={resetPassword}>
                      {t(language, "adminResetPasswordButton")}
                    </ActionButton>
                  )}
                  {/* Print shortcuts for this user's models/labels (userId, optionally narrowed by the selected event) */}
                  <PrintActions
                    language={language}
                    params={{ userId: editProfile.id, eventId: exportEventId || undefined }}
                  />
                </Stack>

                <Divider />

                {/* Profile fields - view mode */}
                {!editingFields && (
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileUsername")}</Typography>
                      <Typography>{editProfile.username || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileFirstName")}</Typography>
                      <Typography>{editProfile.firstName || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileLastName")}</Typography>
                      <Typography>{editProfile.lastName || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profilePhone")}</Typography>
                      <Typography>{editProfile.phone || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileEmergencyContact")}</Typography>
                      <Typography>{editProfile.emergencyContact || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileCity")}</Typography>
                      <Typography>{editProfile.city || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileCountry")}</Typography>
                      <Typography>{countryName(editProfile.country, language) || "-"}</Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="caption" color="text.secondary">{t(language, "profileSocialSection")}</Typography>
                      <SocialLinks
                        language={language}
                        instagram={editProfile.instagram}
                        facebook={editProfile.facebook}
                        website={editProfile.website}
                        patreon={editProfile.patreon}
                        pinterest={editProfile.pinterest}
                        tiktok={editProfile.tiktok}
                      />
                    </Grid>
                  </Grid>
                )}

                {/* Profile fields - edit mode */}
                {editingFields && (
                  <ProfileEditSections
                    language={language}
                    value={profileForm}
                    onChange={(next) => setProfileForm(next)}
                    phoneError={phoneError}
                    emergencyPhoneError={emergencyPhoneError}
                    onPhoneErrorChange={setPhoneError}
                    onEmergencyPhoneErrorChange={setEmergencyPhoneError}
                    showIdentityFields={false}
                  />
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              {!editingFields ? (
                <>
                  <ActionButton tip={t(language, "tipUserEditFields")} onClick={() => {
                    setEditingFields(true);
                    setPhoneError(false);
                    setEmergencyPhoneError(false);
                    setProfileForm({
                      username: editProfile.username,
                      firstName: editProfile.firstName,
                      lastName: editProfile.lastName,
                      phone: editProfile.phone,
                      city: editProfile.city,
                      emergencyContact: editProfile.emergencyContact,
                      emergencyContactName: editProfile.emergencyContactName,
                      instagram: editProfile.instagram,
                      facebook: editProfile.facebook,
                      website: editProfile.website,
                      patreon: editProfile.patreon,
                      pinterest: editProfile.pinterest,
                      tiktok: editProfile.tiktok,
                      country: editProfile.country,
                      publicProfile: editProfile.publicProfile
                    });
                  }}>
                    {t(language, "profileEditButton")}
                  </ActionButton>
                  <ActionButton tip={t(language, "tipDialogClose")} onClick={closeEditDialog}>{t(language, "adminDialogClose")}</ActionButton>
                </>
              ) : (
                <>
                  <ActionButton tip={t(language, "tipUserSave")} onClick={saveProfile} variant="contained">{t(language, "profileSaveButton")}</ActionButton>
                  <ActionButton tip={t(language, "tipEditCancel")} onClick={() => setEditingFields(false)}>{t(language, "profileCancelButton")}</ActionButton>
                </>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </PageContainer>
  );
}
