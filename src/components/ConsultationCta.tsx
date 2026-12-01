import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Check, CheckCircle2 } from "lucide-react";
import { useQuote } from "@/components/QuoteRequest";
import { useAsia } from "@/lib/asia-i18n";
import { translatedUiText } from "@/lib/locale-text";
import { trackEvent } from "@/lib/analytics";
import { getBrowserClient } from "@/lib/browser-client";
import { cn } from "@/lib/utils";

type ConsultationCtaProps = {
  className?: string;
  source?: string;
};

const ConsultationCta = ({ className, source = "page_footer_cta" }: ConsultationCtaProps) => {
  const { lang, t } = useAsia();
  const { open } = useQuote();
  const c = (en: string, zh: string, ru: string, es: string) =>
    lang === "zh" ? zh : lang === "ru" ? ru : lang === "es" ? es : translatedUiText(lang, en);

  const handleClick = () => {
    trackEvent("select_cta", { source });
    open({ source });
  };

  return (
    <section
      data-consultation-cta
      className={cn("container py-12 md:py-20", className)}
      aria-labelledby={`${source}-title`}
    >
      <div className="relative overflow-hidden rounded-[2rem] bg-foreground px-6 py-10 text-background shadow-pop sm:px-9 md:rounded-[3rem] md:px-12 md:py-16 lg:px-16">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-primary/25 blur-3xl" aria-hidden="true" />
        <div
          className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-amber-200/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-14">
          <div className="max-w-4xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary sm:text-sm">
              {c(
                "Start with one conversation",
                "从一次沟通开始",
                "Начните с одного разговора",
                "Empieza con una conversación",
              )}
            </p>
            <h2
              id={`${source}-title`}
              className="mt-3 max-w-4xl font-display text-4xl font-medium leading-[0.98] tracking-tight sm:text-5xl md:text-6xl"
            >
              {c(
                "You do not need every answer before you begin.",
                "开始之前，你不需要先知道所有答案。",
                "Необязательно знать все ответы, чтобы начать.",
                "No necesitas tener todas las respuestas antes de empezar.",
              )}
            </h2>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-background/65 sm:text-base">
              {c(
                "Tell us what you are considering. We will help you turn your questions into a clear next step. It is free and carries no obligation.",
                "告诉我们你正在考虑什么。我们会帮你把疑问变成清晰的下一步，免费且无需承诺。",
                "Расскажите, что вы рассматриваете. Мы поможем превратить вопросы в понятный следующий шаг. Это бесплатно и без обязательств.",
                "Cuéntanos qué estás considerando. Te ayudaremos a convertir tus preguntas en un siguiente paso claro. Es gratis y sin compromiso.",
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClick}
            className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-primary px-8 py-3 text-center text-base font-semibold leading-snug text-primary-foreground shadow-glow transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-foreground lg:w-auto lg:max-w-80"
          >
            <span>{t("hero.cta")}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};

type HandbookRequestProps = {
  className?: string;
  /** Page the form sits on, saved with the request, e.g. "treatment_landing_rhinoplasty". */
  source?: string;
  /** What the visitor was reading, e.g. "Rhinoplasty", so the team can tailor the reply. */
  topic?: string;
};

/** Signed-out visitors can insert a request but cannot read it back, so the id is created in the browser. */
const newHandbookRequestId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (ch) => {
    const n = Number(ch);
    return (n ^ ((Math.random() * 16) & (15 >> (n / 4)))).toString(16);
  });
};

/**
 * Email capture for the patient handbook. The request is saved with the consultation requests and the team is
 * notified, then a coordinator replies with the handbook. Nothing here promises instant delivery.
 */
export const HandbookRequest = ({ className, source = "page", topic }: HandbookRequestProps) => {
  const { lang } = useAsia();
  const c = (en: string, zh: string, ru: string, es: string) =>
    lang === "zh" ? zh : lang === "ru" ? ru : lang === "es" ? es : translatedUiText(lang, en);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "invalid" | "sending" | "sent" | "failed">("idle");
  const titleId = `handbook-${source}-title`;
  const address = email.trim();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    // Analytics never receives the email address or the procedure.
    trackEvent("select_cta", { source: "handbook", position: "handbook_form" });
    try {
      const supabase = await getBrowserClient();
      const id = newHandbookRequestId();
      const { error } = await supabase.from("quote_requests").insert({
        id,
        name: (address.split("@")[0] || "Website visitor").slice(0, 120),
        email: address,
        phone: "",
        country: "",
        procedure: (topic ? `Handbook request: ${topic}` : "Handbook request").slice(0, 150),
        notes: `Handbook request. Email the Sino Aesthetics handbook to ${address}.`,
        contact_method: "email",
        source: `handbook_${source}`.slice(0, 120),
      });
      if (error) throw error;
      void supabase.functions.invoke("quote-notification", { body: { requestId: id } }).catch(() => undefined);
      trackEvent("generate_lead", { source: "handbook", option: "handbook" });
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  const inside = [
    c(
      "The 11 steps from your first question to follow-up at home",
      "从第一次提问到回国随访的 11 个步骤",
      "11 шагов: от первого вопроса до наблюдения после возвращения домой",
      "Los 11 pasos, desde tu primera pregunta hasta el seguimiento en casa",
    ),
    c(
      "Starting prices for 7 procedures: China beside New York, London, Sydney and Singapore",
      "7 个项目的起步价：中国与纽约、伦敦、悉尼、新加坡对比",
      "Начальные цены на 7 процедур: Китай рядом с Нью-Йорком, Лондоном, Сиднеем и Сингапуром",
      "Precios iniciales de 7 procedimientos: China frente a Nueva York, Londres, Sídney y Singapur",
    ),
    c(
      "56 procedures in 9 categories, with partner surgeons, hospitals and cities",
      "9 大类 56 个项目，以及合作专家、医院和城市",
      "56 процедур в 9 категориях, а также хирурги-партнёры, клиники и города",
      "56 procedimientos en 9 categorías, con cirujanos, hospitales y ciudades asociados",
    ),
  ];

  return (
    <section data-handbook-request className={cn("container py-12 md:py-20", className)} aria-labelledby={titleId}>
      <div className="grid gap-8 rounded-[2rem] border border-primary/15 bg-card p-6 shadow-soft sm:p-9 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-12 md:rounded-[3rem] md:p-12">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand">
            <BookOpen className="size-4" aria-hidden="true" />
            {c("Free handbook", "免费手册", "Бесплатный гид", "Guía gratuita")}
          </p>
          <h2 id={titleId} className="mt-3 font-display text-3xl font-medium leading-tight tracking-tight md:text-4xl">
            {c(
              "Not ready to talk yet? Read the handbook first.",
              "还没准备好咨询？先看手册。",
              "Пока не готовы к разговору? Сначала прочитайте гид.",
              "¿Aún no quieres hablar? Lee primero la guía.",
            )}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {c(
              "Leave your email and we will send you our 16-page handbook for cosmetic care in China.",
              "留下邮箱，我们把 16 页的赴华医美手册发给你。",
              "Оставьте email, и мы пришлём вам наш 16-страничный гид по эстетической медицине в Китае.",
              "Déjanos tu email y te enviaremos nuestra guía de 16 páginas sobre medicina estética en China.",
            )}
          </p>
          <ul className="mt-5 space-y-3">
            {inside.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-foreground">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1.5rem] bg-primary/[0.07] p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-4">
            <div
              aria-hidden="true"
              className="grid h-20 w-16 shrink-0 place-items-center rounded-lg bg-foreground text-background shadow-soft"
            >
              <BookOpen className="size-6 text-primary" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold leading-tight">
                {c(
                  "Sino Aesthetics handbook",
                  "Sino Aesthetics 手册",
                  "Гид Sino Aesthetics",
                  "Guía de Sino Aesthetics",
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {c(
                  "16 pages · English and Chinese",
                  "16 页 · 中英文",
                  "16 страниц · английский и китайский",
                  "16 páginas · inglés y chino",
                )}
              </p>
            </div>
          </div>
          {status === "sent" ? (
            <div role="status" className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-semibold leading-snug">
                  {c(
                    `Thank you. We will email the handbook to ${address}.`,
                    `谢谢。我们会把手册发到 ${address}。`,
                    `Спасибо. Мы отправим гид на ${address}.`,
                    `Gracias. Enviaremos la guía a ${address}.`,
                  )}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {c(
                    "You can reply to that email with any question.",
                    "收到后，直接回复邮件就可以提问。",
                    "На это письмо можно ответить с любым вопросом.",
                    "Puedes responder a ese correo con cualquier pregunta.",
                  )}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label htmlFor={`${titleId}-email`} className="text-sm font-semibold">
                {c("Email address", "邮箱地址", "Адрес электронной почты", "Correo electrónico")}
              </label>
              <input
                id={`${titleId}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (status === "invalid" || status === "failed") setStatus("idle");
                }}
                placeholder="you@example.com"
                aria-invalid={status === "invalid"}
                aria-describedby={status === "invalid" || status === "failed" ? `${titleId}-error` : undefined}
                className="mt-2 h-12 w-full rounded-xl border border-input bg-background px-4 text-base focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {(status === "invalid" || status === "failed") && (
                <p id={`${titleId}-error`} role="alert" className="mt-2 text-sm text-destructive">
                  {status === "invalid"
                    ? c(
                        "Please enter a valid email address.",
                        "请输入有效的邮箱地址。",
                        "Введите корректный адрес электронной почты.",
                        "Introduce un correo electrónico válido.",
                      )
                    : c(
                        "We could not send your request. Please try again in a few minutes, or email contact@sinoaesthetics.com.",
                        "请求没有发送成功。请几分钟后再试，或直接发邮件到 contact@sinoaesthetics.com。",
                        "Не удалось отправить запрос. Повторите попытку через несколько минут или напишите на contact@sinoaesthetics.com.",
                        "No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos o escribe a contact@sinoaesthetics.com.",
                      )}
                </p>
              )}
              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-center text-base font-semibold leading-snug text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
              >
                <span>
                  {status === "sending"
                    ? c("Sending…", "发送中…", "Отправка…", "Enviando…")
                    : c("Send me the handbook", "把手册发给我", "Пришлите мне гид", "Envíenme la guía")}
                </span>
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </button>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {c(
                  "A coordinator sends it by email. We use your address to send the handbook and to follow up on your enquiry.",
                  "手册由协调员通过邮件发送。你的邮箱用于发送手册和后续答复。",
                  "Гид отправляет координатор по электронной почте. Мы используем ваш адрес, чтобы отправить гид и ответить на ваш запрос.",
                  "Un coordinador la envía por correo. Usamos tu dirección para enviarte la guía y dar seguimiento a tu consulta.",
                )}{" "}
                <Link to="/privacy" className="underline underline-offset-4 hover:text-foreground">
                  {c("Privacy Policy", "隐私政策", "Политика конфиденциальности", "Política de privacidad")}
                </Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default ConsultationCta;
