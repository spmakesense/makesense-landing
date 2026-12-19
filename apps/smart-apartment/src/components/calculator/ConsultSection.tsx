"use client";

import { MessageCircle, Phone } from "lucide-react";
import { useState } from "react";
import { ADVISOR } from "@/lib/brand";
import { useCalculator } from "@/lib/calculator/store";
import { Button, Checkbox, Field, Note, Select, TextInput } from "../ui";
import { ASSET } from "@/lib/assets";
import { LineArt } from "./LineArt";

type Contact = "phone" | "whatsapp" | "email";

interface LeadForm {
  fullName: string;
  phone: string;
  email: string;
  project: string;
  lottery: string;
  contactMethod: Contact;
  wantsReportByEmail: boolean;
  consentContact: boolean;
  consentMarketing: boolean;
}

function validate(f: LeadForm): Partial<Record<keyof LeadForm, string>> {
  const e: Partial<Record<keyof LeadForm, string>> = {};
  if (f.fullName.trim().length < 2) e.fullName = "יש להזין שם מלא.";
  const digits = f.phone.replace(/\D/g, "");
  if (!/^0\d{8,9}$/.test(digits)) e.phone = "יש להזין מספר טלפון ישראלי תקין, לדוגמה 050-1234567.";
  if ((f.contactMethod === "email" || f.wantsReportByEmail) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()))
    e.email = "יש להזין כתובת מייל תקינה.";
  if (!f.consentContact) e.consentContact = "כדי שנוכל לחזור אליכם, יש לאשר יצירת קשר בנוגע לפנייה.";
  return e;
}

export function ConsultSection() {
  const project = useCalculator((s) => s.project);
  const [form, setForm] = useState<LeadForm>({
    fullName: "",
    phone: "",
    email: "",
    project: "",
    lottery: "",
    contactMethod: "phone",
    wantsReportByEmail: false,
    consentContact: false,
    consentMarketing: false,
  });
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({});
  const [submitted, setSubmitted] = useState(false);
  const set = <K extends keyof LeadForm>(k: K, v: LeadForm[K]) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length === 0) setSubmitted(true);
    else document.getElementById(`lead-${Object.keys(e)[0]}`)?.focus();
  };

  return (
    <section id="consult" aria-labelledby="consult-title" className="relative scroll-mt-20 overflow-hidden bg-brand-deep text-white">
      <LineArt className="pointer-events-none absolute inset-x-0 bottom-0 h-32 text-white/[0.08] md:h-48" />
      <div className="relative mx-auto grid max-w-[1200px] gap-10 px-4 py-14 md:grid-cols-[0.9fr_1.1fr] md:px-8 md:py-20">
        <div>
          <p className="flex items-center gap-2.5 text-[15px] font-bold text-sky">
            <span aria-hidden className="h-0.5 w-8 bg-sky" />
            שיחת ייעוץ ראשונית ללא עלות
          </p>
          <h2 id="consult-title" className="mt-3 text-[32px] font-black leading-[1.08] md:text-[46px]">
            רוצים להגיע ליום הבחירה
            <span className="accent block pt-1 text-[38px] text-sky md:text-[56px]">עם תוכנית מימון ורשימת דירות מסודרת?</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-[18px] text-white/85">
            בפגישת ייעוץ בונים יחד מסגרת תקציב, בודקים את אפשרויות המימון ומכינים רשימה מדורגת של הדירות שמתאימות לכם.
          </p>
          <div className="mt-8 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ASSET.portrait} alt="" width={440} height={970} className="size-20 rounded-full border-2 border-sky bg-white object-cover object-top" />
            <div>
              <p className="text-[20px] font-extrabold">{ADVISOR.name}</p>
              <p className="text-[15px] text-white/80">{ADVISOR.title} · {ADVISOR.brand}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="onDark" href={ADVISOR.whatsappHref}>
              <MessageCircle aria-hidden className="size-5" />
              וואטסאפ
            </Button>
            <a
              href={ADVISOR.phoneHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sky/70 px-5 font-semibold transition-colors duration-150 hover:bg-white/10"
            >
              <Phone aria-hidden className="size-5" />
              <span className="num" dir="ltr">{ADVISOR.phoneDisplay}</span>
            </a>
          </div>
        </div>

        <div className="rounded-[28px] border-t-4 border-turquoise bg-surface p-5 text-ink shadow-raised md:p-8">
          {submitted ? (
            <div role="status" className="flex flex-col gap-4">
              <h3 className="text-[22px] font-black text-brand-deep">הטופס מולא כראוי</h3>
              <Note tone="warning" title="סביבת הדגמה: הפרטים לא נשלחו">
                בגרסה הזו אין עדיין חיבור לשליחת פניות או מיילים. הפרטים לא נשלחו ולא נשמרו בשום מקום. כדי לתאם פגישה כבר עכשיו, אפשר
                לפנות בוואטסאפ או בטלפון.
              </Note>
              <Button variant="secondary" onClick={() => setSubmitted(false)}>חזרה לטופס</Button>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} aria-labelledby="lead-title">
              <h3 id="lead-title" className="text-[22px] font-black text-brand-deep">לתיאום פגישת ייעוץ</h3>
              <p className="mt-1 text-[14px] text-ink-2">אנחנו מבקשים רק את מה שנדרש כדי לחזור אליכם. נתוני המחשבון לא נשלחים עם הפנייה.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="שם מלא" htmlFor="lead-fullName" error={errors.fullName}>
                  {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} autoComplete="name" value={form.fullName} onChange={(v) => set("fullName", v)} invalid={!!errors.fullName} required />}
                </Field>
                <Field label="טלפון" htmlFor="lead-phone" error={errors.phone}>
                  {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} type="tel" autoComplete="tel" value={form.phone} onChange={(v) => set("phone", v)} invalid={!!errors.phone} required />}
                </Field>
                <Field label="מייל" htmlFor="lead-email" hint="נדרש אם בחרתם קבלת דוח או חזרה במייל" error={errors.email}>
                  {({ id, describedBy }) => <TextInput id={id} describedBy={describedBy} type="email" autoComplete="email" value={form.email} onChange={(v) => set("email", v)} invalid={!!errors.email} />}
                </Field>
                <Field label="איך נוח לחזור אליכם?" htmlFor="lead-contactMethod">
                  {({ id }) => (
                    <Select<Contact>
                      id={id}
                      value={form.contactMethod}
                      onChange={(v) => set("contactMethod", v)}
                      options={[
                        { value: "phone", label: "שיחת טלפון" },
                        { value: "whatsapp", label: "וואטסאפ" },
                        { value: "email", label: "מייל" },
                      ]}
                    />
                  )}
                </Field>
                <Field label="פרויקט" htmlFor="lead-project">
                  {({ id }) => <TextInput id={id} value={form.project} placeholder={project.projectName} onChange={(v) => set("project", v)} />}
                </Field>
                <Field label="מספר הגרלה" htmlFor="lead-lottery">
                  {({ id }) => <TextInput id={id} value={form.lottery} placeholder={project.lotteryNumber} onChange={(v) => set("lottery", v)} />}
                </Field>
              </div>
              <div className="mt-4 flex flex-col border-t border-line pt-3">
                <Checkbox checked={form.wantsReportByEmail} onChange={(v) => set("wantsReportByEmail", v)}>
                  אשמח לקבל את הדוח במייל
                </Checkbox>
                <Checkbox id="lead-consentContact" checked={form.consentContact} onChange={(v) => set("consentContact", v)} describedBy={errors.consentContact ? "lead-consent-err" : undefined}>
                  אני מאשר/ת ל-{ADVISOR.brand} ליצור איתי קשר בנוגע לפנייה זו
                </Checkbox>
                {errors.consentContact && <p id="lead-consent-err" className="text-[13px] font-medium text-negative">{errors.consentContact}</p>}
                <Checkbox checked={form.consentMarketing} onChange={(v) => set("consentMarketing", v)}>
                  אשמח לקבל גם תכנים ועדכונים שיווקיים (לא חובה)
                </Checkbox>
              </div>
              <Button type="submit" className="mt-5 min-h-14 w-full text-[18px]">לתיאום פגישת ייעוץ</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
