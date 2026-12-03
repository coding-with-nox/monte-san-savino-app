import React, { useEffect, useState } from "react";
import { InputAdornment, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { api } from "../../lib/api";
import { Language, t } from "../../lib/i18n";
import { getRole } from "../../lib/auth";
import { MemberRole, parseEuros } from "../../lib/pricing";
import SectionCard from "../../components/SectionCard";
import useToast from "../../components/useToast";
import { useConfirm } from "../../components/ConfirmDialog";
import { ActionButton, TipIconButton } from "../../components/ActionButton";
import type { AdminData } from "./useAdminData";

/**
 * Every fee in one tab: the base fee (admin only), the coauthor role prices (managers and above) and the
 * categories free to enter (read-only: they are switched in the events tab).
 */
export default function FeesTab({ language, data }: { language: Language; data: AdminData }) {
  const toast = useToast();
  const { confirm, node: confirmNode } = useConfirm(language);
  const isAdmin = getRole() === "admin";
  const [fee, setFee] = useState("");
  const [savingFee, setSavingFee] = useState(false);
  const [memberRoles, setMemberRoles] = useState<MemberRole[]>([]);
  const [newMemberRoleName, setNewMemberRoleName] = useState("");
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  async function loadMemberRoles() {
    try { setMemberRoles(await api<MemberRole[]>("/admin/member-roles")); } catch { setMemberRoles([]); }
  }
  useEffect(() => {
    if (isAdmin) {
      api<Record<string, string>>("/settings")
        .then((s) => {
          const cents = Number.parseInt(s?.baseFeeCents ?? "", 10);
          if (Number.isFinite(cents)) setFee(String(cents / 100));
        })
        .catch(() => undefined);
    }
    void loadMemberRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function memberRoleError(err: any) {
    if (err?.code === "IN_USE") toast.error(t(language, "adminCatalogInUse"));
    else if (err?.code === "NAME_TAKEN") toast.error(t(language, "adminCatalogNameTaken"));
    else toast.error(err?.message ?? String(err));
  }

  async function saveFee() {
    const cents = parseEuros(fee);
    if (cents === null) {
      toast.error(t(language, "adminPriceInvalid"));
      return;
    }
    setSavingFee(true);
    try {
      await api("/admin/settings", { method: "PUT", body: JSON.stringify({ baseFeeCents: String(cents) }) });
      toast.success(t(language, "adminSaved"));
    } catch (err: any) {
      toast.error(err?.message ?? String(err));
    } finally {
      setSavingFee(false);
    }
  }

  async function savePrice(role: MemberRole) {
    const price = parseEuros(priceDrafts[role.id] ?? "");
    if (price === null) {
      toast.error(t(language, "adminPriceInvalid"));
      return;
    }
    try {
      await api(`/admin/member-roles/${role.id}`, { method: "PUT", body: JSON.stringify({ price }) });
      setPriceDrafts(({ [role.id]: _saved, ...rest }) => rest);
      await loadMemberRoles();
      toast.success(t(language, "adminSaved"));
    } catch (err: any) {
      toast.error(err?.message ?? String(err));
    }
  }
  async function createMemberRole() {
    if (!newMemberRoleName.trim()) return;
    try {
      await api("/admin/member-roles", { method: "POST", body: JSON.stringify({ name: newMemberRoleName.trim() }) });
      setNewMemberRoleName("");
      await loadMemberRoles();
    } catch (err: any) {
      memberRoleError(err);
    }
  }
  async function deleteMemberRole(id: string) {
    if (!(await confirm(t(language, "confirmDelete")))) return;
    try {
      await api(`/admin/member-roles/${id}`, { method: "DELETE" });
      await loadMemberRoles();
    } catch (err: any) {
      memberRoleError(err);
    }
  }

  const freeCategories = data.categories.filter((c) => c.freeToEnter);

  return (
    <Stack spacing={2}>
      {toast.node}
      {isAdmin && (
        <SectionCard tourId="rules-fee" title={t(language, "rulesFeeTitle")}>
          <Stack spacing={1.5}>
            <Typography variant="body2" color="text.secondary">{t(language, "rulesFeeHelp")}</Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                size="small"
                label={t(language, "rulesFeeLabel")}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                inputProps={{ inputMode: "decimal" }}
                InputProps={{ startAdornment: <InputAdornment position="start">€</InputAdornment> }}
              />
              <ActionButton tip={t(language, "tipRulesSaveFee")} variant="contained" size="small" onClick={saveFee} disabled={savingFee || !fee.trim()}>
                {t(language, "adminSave")}
              </ActionButton>
            </Stack>
          </Stack>
        </SectionCard>
      )}

      <SectionCard tourId="admin-roles" title={t(language, "adminMemberRolesTitle")}>
        <Stack direction="row" spacing={1} sx={{ mb: 2 }} alignItems="center">
          <TextField size="small" label={t(language, "adminMemberRoleName")} value={newMemberRoleName} onChange={(e) => setNewMemberRoleName(e.target.value)} />
          <ActionButton tip={t(language, "tipMemberRoleAdd")} variant="contained" size="small" onClick={createMemberRole} disabled={!newMemberRoleName.trim()}>
            {t(language, "adminMemberRolesAddButton")}
          </ActionButton>
        </Stack>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>{t(language, "adminMemberRoleName")}</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>{t(language, "adminMemberRolePrice")}</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {memberRoles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell>{role.name}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <TextField
                        size="small"
                        sx={{ width: 110 }}
                        value={priceDrafts[role.id] ?? (role.price != null ? String(role.price / 100) : "")}
                        onChange={(e) => setPriceDrafts((d) => ({ ...d, [role.id]: e.target.value }))}
                        inputProps={{ inputMode: "decimal", "aria-label": `${t(language, "adminMemberRolePrice")}: ${role.name}` }}
                        InputProps={{ startAdornment: <InputAdornment position="start">€</InputAdornment> }}
                      />
                      <ActionButton tip={t(language, "tipMemberRolePrice")} size="small" onClick={() => savePrice(role)} disabled={priceDrafts[role.id] === undefined}>
                        {t(language, "adminSave")}
                      </ActionButton>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <TipIconButton tip={t(language, "tipMemberRoleDelete")} aria-label={`${t(language, "actionDelete")} ${role.name}`} size="small" color="error" onClick={() => deleteMemberRole(role.id)}>
                      <DeleteIcon fontSize="small" />
                    </TipIconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </SectionCard>

      <SectionCard tourId="fees-free" title={t(language, "feesFreeTitle")}>
        <Stack spacing={0.5}>
          <Typography variant="body2" color="text.secondary">{t(language, "feesFreeHelp")}</Typography>
          {freeCategories.length === 0 && <Typography variant="body2">{t(language, "feesFreeNone")}</Typography>}
          {freeCategories.map((c) => (
            <Typography key={c.id} variant="body2">{`${c.name} (${data.eventName(c.eventId)})`}</Typography>
          ))}
        </Stack>
      </SectionCard>
      {confirmNode}
    </Stack>
  );
}
