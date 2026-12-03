import React, { useEffect, useState } from "react";
import { Stack, Typography } from "@mui/material";
import { api } from "../lib/api";
import { getRole } from "../lib/auth";
import { Language, t } from "../lib/i18n";
import PageContainer from "../components/PageContainer";
import SectionCard from "../components/SectionCard";
import JudgeMonitoring, { type MonitoringRow } from "../components/JudgeMonitoring";
import LiveJudgingCard from "../components/LiveJudgingCard";
import { ActionButton } from "../components/ActionButton";
import { useConfirm } from "../components/ConfirmDialog";
import useToast from "../components/useToast";

/** Replaces each `{name}` placeholder of a translated text. */
function fill(text: string, values: Record<string, number | string>) {
  return Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), text);
}

/**
 * Jury president: supervises the judges. Judge progress and discordant votes (model codes only), a reminder
 * to the judges with unfinished classes, and the reopening of a closed class. Nothing here votes or edits classes.
 */
export default function Jury({ language }: { language: Language }) {
  const toast = useToast();
  const { confirm, node: confirmNode } = useConfirm(language);
  const [events, setEvents] = useState<{ id: string; name: string }[]>([]);
  const [eventId, setEventId] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [remindBusy, setRemindBusy] = useState(false);

  useEffect(() => {
    const path = getRole() === "jury_president" ? "/public/events?status=all" : "/events";
    api<{ id: string; name: string }[]>(path).then(setEvents).catch(() => undefined);
  }, []);

  async function remindJudges() {
    if (!eventId) return;
    if (!(await confirm(t(language, "juryRemindConfirm")))) return;
    setRemindBusy(true);
    try {
      const res = await api<{ total: number; sent: number }>("/admin/reminders/judges", { method: "POST", body: JSON.stringify({ eventId }) });
      toast.success(res.total === 0 ? t(language, "juryRemindNone") : fill(t(language, "juryRemindDone"), { sent: res.sent, total: res.total }));
    } catch (err: any) {
      toast.error(err?.message ?? String(err));
    } finally {
      setRemindBusy(false);
    }
  }

  async function reopenClass(row: MonitoringRow) {
    if (!(await confirm(fill(t(language, "juryReopenConfirm"), { name: row.categoryName })))) return;
    try {
      await api(`/categories/${encodeURIComponent(row.categoryId)}/status`, { method: "PATCH", body: JSON.stringify({ status: "open" }) });
      toast.success(t(language, "juryReopened"));
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      toast.error(err?.message ?? String(err));
    }
  }

  return (
    <PageContainer maxWidth="lg">
      <Stack spacing={3}>
        <SectionCard title={t(language, "juryPageTitle")}>
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">{t(language, "juryPageHint")}</Typography>
            <JudgeMonitoring
              language={language}
              events={events}
              eventId={eventId}
              onEventChange={setEventId}
              refreshKey={refreshKey}
              headerActions={(
                <ActionButton
                  tip={t(language, "tipJuryRemind")}
                  size="small"
                  variant="outlined"
                  disabled={!eventId || remindBusy}
                  onClick={remindJudges}
                >
                  {t(language, "juryRemindButton")}
                </ActionButton>
              )}
              renderRowActions={(row) => (row.status === "closed" ? (
                <ActionButton tip={t(language, "tipJuryReopen")} size="small" variant="outlined" color="warning" onClick={() => reopenClass(row)}>
                  {t(language, "juryReopenButton")}
                </ActionButton>
              ) : null)}
            />
          </Stack>
        </SectionCard>
        {eventId && <LiveJudgingCard language={language} eventId={eventId} />}
      </Stack>
      {toast.node}
      {confirmNode}
    </PageContainer>
  );
}
