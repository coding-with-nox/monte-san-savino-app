import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControlLabel,
  FormHelperText,
  Grid,
  Link,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { MuiTelInput, matchIsValidTel } from "mui-tel-input";
import { ApiError, api, errorCode } from "../lib/api";
import { Language, t } from "../lib/i18n";
import { PRIVACY_POLICY_VERSION } from "../lib/privacyNotice";
import PageContainer from "../components/PageContainer";
import EmptyState from "../components/EmptyState";
import useToast from "../components/useToast";
import TurnstileWidget, { TurnstileHandle } from "../components/TurnstileWidget";
import { ActionButton } from "../components/ActionButton";

export type PublicCourse = {
  id: string;
  name: string;
  description: string | null;
  startDate: string | null;
  endDate: string | null;
  location: string | null;
  maxSeats: number;
  seatsLeft: number;
};

type CourseForm = { firstName: string; lastName: string; email: string; phone: string; privacy: boolean };
type CourseErrors = Partial<Record<keyof CourseForm, string>>;

const EMPTY_FORM: CourseForm = { firstName: "", lastName: "", email: "", phone: "", privacy: false };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Field checks of the registration form (the backend repeats them). */
export function validateCourseForm(form: CourseForm, language: Language): CourseErrors {
  const required = t(language, "coursesRequired");
  const errors: CourseErrors = {};
  if (!form.firstName.trim()) errors.firstName = required;
  if (!form.lastName.trim()) errors.lastName = required;
  if (!form.email.trim()) errors.email = required;
  else if (form.email.trim().length > 254 || !EMAIL_RE.test(form.email.trim())) errors.email = t(language, "emailValidationInvalid");
  if (!form.phone.trim()) errors.phone = required;
  else if (!matchIsValidTel(form.phone)) errors.phone = t(language, "profilePhoneError");
  if (!form.privacy) errors.privacy = t(language, "signupPrivacyRequired");
  return errors;
}

interface PublicCoursesProps {
  language: Language;
}

export default function PublicCourses({ language }: PublicCoursesProps) {
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<CourseForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<CourseErrors>({});
  const [busy, setBusy] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [turnstileSiteKey, setTurnstileSiteKey] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<TurnstileHandle>(null);
  const toast = useToast();

  async function load() {
    try {
      setCourses(await api<PublicCourse[]>("/academy/courses"));
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  useEffect(() => {
    load();
    api<{ turnstileSiteKey?: string | null }>("/public/registration")
      .then((res) => setTurnstileSiteKey(res?.turnstileSiteKey || null))
      .catch(() => setTurnstileSiteKey(null));
  }, []);

  function open(courseId: string) {
    setOpenId(openId === courseId ? null : courseId);
    setForm(EMPTY_FORM);
    setErrors({});
    setTurnstileToken("");
  }

  const set = <K extends keyof CourseForm>(key: K, value: CourseForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function submit(course: PublicCourse) {
    const found = validateCourseForm(form, language);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await api(`/academy/courses/${course.id}/register`, {
        method: "POST",
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          privacyAccepted: true,
          privacyVersion: PRIVACY_POLICY_VERSION,
          lang: language,
          ...(turnstileSiteKey ? { turnstileToken } : {})
        })
      });
      setDoneId(course.id);
      setOpenId(null);
      setForm(EMPTY_FORM);
      await load();
    } catch (err: unknown) {
      // Turnstile tokens are single use: any failed attempt needs a fresh challenge.
      turnstileRef.current?.reset();
      setTurnstileToken("");
      const code = errorCode(err);
      const message = code === "COURSE_FULL" ? t(language, "coursesErrorFull")
        : code === "ALREADY_REGISTERED" ? t(language, "coursesErrorAlready")
        : code === "CAPTCHA_FAILED" ? t(language, "coursesErrorCaptcha")
        : err instanceof ApiError ? err.message : t(language, "errorGeneric");
      toast.error(message);
      if (code === "COURSE_FULL") await load();
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageContainer>
      {toast.node}
      <Stack spacing={3}>
        <Typography variant="h4">{t(language, "coursesTitle")}</Typography>
        {courses.map((course) => {
          const full = course.seatsLeft <= 0;
          const dates = [course.startDate, course.endDate].filter(Boolean).join(" — ");
          return (
            <Card key={course.id} data-testid="course-card">
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Typography variant="h6">{course.name}</Typography>
                    <Chip size="small" color={full ? "default" : "success"} label={full ? t(language, "coursesFull") : `${t(language, "coursesSeatsLabel")}: ${course.seatsLeft}/${course.maxSeats}`} />
                  </Stack>
                  {course.description && <Typography variant="body2">{course.description}</Typography>}
                  <Typography variant="body2" color="text.secondary">
                    {[dates, course.location && `${t(language, "coursesLocation")}: ${course.location}`].filter(Boolean).join(" · ")}
                  </Typography>
                  {doneId === course.id && <Alert severity="success">{t(language, "coursesSuccess")}</Alert>}
                  {!full && (
                    <Stack alignSelf="flex-start">
                      <ActionButton tip={t(language, "tipCoursesRegister")} variant="contained" onClick={() => open(course.id)}>
                        {t(language, "coursesRegisterButton")}
                      </ActionButton>
                    </Stack>
                  )}
                  {openId === course.id && (
                    <Stack spacing={2} component="form" noValidate onSubmit={(e: React.FormEvent) => { e.preventDefault(); void submit(course); }}
                      data-testid="course-form">
                      <Typography variant="subtitle1">{t(language, "coursesFormTitle")}</Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <TextField label={`${t(language, "coursesFirstName")} *`} value={form.firstName} fullWidth
                            onChange={(e) => set("firstName", e.target.value)} error={!!errors.firstName} helperText={errors.firstName} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField label={`${t(language, "coursesLastName")} *`} value={form.lastName} fullWidth
                            onChange={(e) => set("lastName", e.target.value)} error={!!errors.lastName} helperText={errors.lastName} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <TextField label={`${t(language, "emailLabel")} *`} type="email" value={form.email} fullWidth
                            onChange={(e) => set("email", e.target.value)} error={!!errors.email} helperText={errors.email} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <MuiTelInput label={`${t(language, "profilePhone")} *`} defaultCountry="IT" value={form.phone} fullWidth
                            onChange={(v) => set("phone", v)} error={!!errors.phone} helperText={errors.phone} />
                        </Grid>
                      </Grid>
                      <div>
                        <FormControlLabel
                          control={<Checkbox checked={form.privacy} onChange={(e) => set("privacy", e.target.checked)} />}
                          label={<Typography variant="body2">{t(language, "signupPrivacy")}</Typography>}
                        />
                        <Link href="/privacy" target="_blank" rel="noopener" variant="body2" sx={{ ml: 4 }}>{t(language, "signupPrivacyLink")}</Link>
                        {errors.privacy && <FormHelperText error>{errors.privacy}</FormHelperText>}
                      </div>
                      {turnstileSiteKey && (
                        <TurnstileWidget ref={turnstileRef} siteKey={turnstileSiteKey} onToken={setTurnstileToken} />
                      )}
                      <Stack direction="row" spacing={1}>
                        <ActionButton tip={t(language, "tipCoursesSubmit")} type="submit" variant="contained"
                          disabled={busy || (!!turnstileSiteKey && !turnstileToken)}>
                          {t(language, "coursesSubmit")}
                        </ActionButton>
                        <ActionButton tip={t(language, "coursesCancel")} variant="text" onClick={() => setOpenId(null)}>
                          {t(language, "coursesCancel")}
                        </ActionButton>
                      </Stack>
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          );
        })}
        {courses.length === 0 && (
          <Card>
            <CardContent>
              <EmptyState title={t(language, "coursesEmpty")} />
            </CardContent>
          </Card>
        )}
      </Stack>
    </PageContainer>
  );
}
