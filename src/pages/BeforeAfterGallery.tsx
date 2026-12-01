import { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Images, Loader2, MessageCircle } from "lucide-react";
import AsiaNavbar from "@/components/AsiaNavbar";
import Footer from "@/components/Footer";
import PageMeta from "@/components/PageMeta";
import { MedicalDisclaimer } from "@/components/MedicalDisclaimer";
import BeforeAfterCard from "@/components/BeforeAfterCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAsia } from "@/lib/asia-i18n";
import { asiaCopy } from "@/lib/asia-copy";
import { getPlanningMarketingCopy } from "@/lib/planning-marketing-copy";
import { usePublishedBeforeAfter } from "@/hooks/use-before-after";
import { usePublishedVideosState } from "@/hooks/use-published-videos";
import TikTokWall from "@/components/TikTokWall";
import QuoteCtaButton from "@/components/QuoteCtaButton";
import { useQuote } from "@/components/QuoteRequest";

type PhotoArea = "eyes" | "nose" | "face" | "body" | "nonsurgical" | "other";
const PHOTO_AREAS: PhotoArea[] = ["eyes", "nose", "face", "body", "nonsurgical", "other"];
/** Broad treatment area of a photo set, read from its Chinese and English procedure names. */
const photoAreaOf = (item: { procedure: string | null; i18n: unknown }): PhotoArea => {
  const bundle = (item.i18n ?? {}) as Record<string, Record<string, unknown> | undefined>;
  const text = [item.procedure, bundle.en?.procedure, bundle.zh?.procedure]
    .filter((value): value is string => typeof value === "string")
    .join(" ");
  if (/inject|filler|botox|thread|projection|注射|填充|线雕|玻尿酸|肉毒/i.test(text)) return "nonsurgical";
  if (/eye|bleph|眼|睑/i.test(text)) return "eyes";
  if (/rhino|nose|nasal|鼻/i.test(text)) return "nose";
  if (/lipo|body|buttock|breast|abdom|吸脂|身体|塑形|臀|胸|腹/i.test(text)) return "body";
  if (/face|facial|chin|jaw|lip|面部|脸|颌|下巴|唇/i.test(text)) return "face";
  return "other";
};

const BeforeAfterGallery = () => {
  const { lang } = useAsia();
  const [searchParams] = useSearchParams();
  const selectedVideo = searchParams.get("video");
  const marketing = getPlanningMarketingCopy(lang);
  const { open: openQuote } = useQuote();
  const c = (en: string, zh: string, ru: string, es?: string) => asiaCopy(lang, { en, zh, ru, es });
  const { items, loading } = usePublishedBeforeAfter(lang);
  const videos = { items: [] as never[], hasMore: false, isLoadingMore: false, loadMore: () => {} };
  const [q, setQ] = useState("");
  const [procedure, setProcedure] = useState<string | null>(null);
  const [area, setArea] = useState<PhotoArea | null>(null);

  const areaLabels: Record<PhotoArea, string> = {
    eyes: c("Eyes", "眼部", "Глаза", "Ojos"),
    nose: c("Nose", "鼻部", "Нос", "Nariz"),
    face: c("Face", "面部", "Лицо", "Rostro"),
    body: c("Body", "身体", "Тело", "Cuerpo"),
    nonsurgical: c("Injectables & threads", "注射与线雕", "Инъекции и нити", "Inyectables e hilos"),
    other: c("Other", "其他", "Другое", "Otros"),
  };
  const areaCounts = useMemo(() => {
    const counts = new Map<PhotoArea, number>();
    items.forEach((item) => counts.set(photoAreaOf(item), (counts.get(photoAreaOf(item)) ?? 0) + 1));
    return counts;
  }, [items]);
  const areaTabs = PHOTO_AREAS.filter((key) => (areaCounts.get(key) ?? 0) > 0);
  // Specific procedures appear as a second, quieter row once an area is chosen.
  const areaProcedures = useMemo(() => {
    if (!area) return [];
    const counts = new Map<string, number>();
    items.forEach((item) => {
      if (item.procedure && photoAreaOf(item) === area)
        counts.set(item.procedure, (counts.get(item.procedure) ?? 0) + 1);
    });
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [items, area]);

  const filtered = useMemo(
    () =>
      items.filter((i) => {
        if (area && photoAreaOf(i) !== area) return false;
        if (procedure && i.procedure !== procedure) return false;
        if (!q.trim()) return true;
        const hay = [i.title, i.caption, i.procedure, i.city, i.doctorName].filter(Boolean).join(" ").toLowerCase();
        return hay.includes(q.trim().toLowerCase());
      }),
    [items, q, procedure, area],
  );

  // Keep previously shared video links working after moving videos to Patient Diaries.
  if (selectedVideo) return <Navigate replace to={`/cases/${encodeURIComponent(selectedVideo)}`} />;

  return (
    <>
      <PageMeta
        title={c(
          "Plastic Surgery Before & After Photos from China",
          "术前术后对比图集 | Sino Aesthetics",
          "Фото до и после | Sino Aesthetics",
          "Fotos antes y después | Sino Aesthetics",
        )}
        description={marketing.photoDescription}
        path="/before-after"
      />
      <div className="min-h-screen bg-background">
        <AsiaNavbar />
        <main className="container py-10 max-w-7xl">
          <header className="mx-auto max-w-2xl text-center">
            <span className="pill bg-accent text-accent-foreground">
              <Images className="size-3.5" />
              {c("Photo results", "图片对比", "Фотографии", "Fotos")}
            </span>
            <h1 className="font-display text-4xl mt-4">
              {c(
                "Plastic surgery before & after photos",
                "术前术后对比图集",
                "Фото до и после",
                "Fotos de antes y después",
              )}
            </h1>
            <p className="text-muted-foreground mt-3">{marketing.photoDescription}</p>
            <p className="text-muted-foreground mt-3">
              {asiaCopy(lang, {
                en: "Drag the slider on each photo to compare.",
                zh: "拖动每张图片中间的滑块即可对比。",
                ru: "Перетащите ползунок на фото, чтобы сравнить.",
                es: "Arrastra el control deslizante de cada foto para comparar.",
                th: "ลากแถบเลื่อนบนแต่ละภาพเพื่อเปรียบเทียบ",
                ms: "Seret peluncur pada setiap foto untuk membandingkan.",
              })}
            </p>
          </header>

          <div className="mx-auto mt-8 flex max-w-4xl flex-col items-center gap-4">
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={c(
                "Search procedure, city or expert",
                "搜索项目、城市或专家",
                "Поиск процедуры, города или эксперта",
                "Buscar procedimiento, ciudad o experto",
              )}
              className="w-full max-w-sm rounded-full"
            />
            <div className="max-w-full overflow-x-auto">
              <div
                role="group"
                aria-label={c("Treatment area", "治疗部位", "Зона", "Zona de tratamiento")}
                className="inline-flex gap-1 rounded-full border border-border bg-card p-1 shadow-soft"
              >
                {[null, ...areaTabs].map((key) => {
                  const active = area === key;
                  return (
                    <button
                      key={key ?? "all"}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setArea(key);
                        setProcedure(null);
                      }}
                      className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "bg-primary text-primary-foreground shadow-soft" : "text-foreground hover:bg-muted"}`}
                    >
                      {key ? areaLabels[key] : c("All", "全部", "Все", "Todos")}
                      <span className={`text-xs font-medium ${active ? "opacity-80" : "text-muted-foreground"}`}>
                        {key ? (areaCounts.get(key) ?? 0) : items.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            {areaProcedures.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2">
                {areaProcedures.map(([name, count]) => {
                  const active = procedure === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setProcedure(active ? null : name)}
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "border-primary bg-primary/15 text-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground"}`}
                    >
                      {name}
                      <span className="opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {loading && <Loader2 className="size-6 animate-spin text-primary mt-10" />}

          {!loading && filtered.length === 0 && (
            <p className="text-muted-foreground mt-10">
              {c(
                "No photo sets published yet.",
                "暂时还没有发布的对比图。",
                "Пока нет опубликованных фотографий.",
                "Aún no hay fotos publicadas.",
              )}
            </p>
          )}

          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <div key={item.id} className="space-y-2">
                <BeforeAfterCard
                  single={item.before_path === item.after_path}
                  before={item.beforeUrl ?? ""}
                  after={item.afterUrl ?? ""}
                  doctor={item.doctorName || item.title}
                  city={[
                    item.city,
                    item.months_after
                      ? c(
                          `${item.months_after} months after`,
                          `术后 ${item.months_after} 个月`,
                          `${item.months_after} мес. после`,
                          `${item.months_after} meses después`,
                        )
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  procedure={item.procedure || item.title}
                  layout="wide"
                />
                {item.caption && <p className="text-sm text-muted-foreground px-1">{item.caption}</p>}
                <button
                  type="button"
                  onClick={() =>
                    openQuote({
                      doctorName: item.doctorName || undefined,
                      procedure: item.procedure || undefined,
                      city: item.city || undefined,
                      intent: "question",
                      source: "before_after_card",
                    })
                  }
                  className="mr-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold text-background hover:bg-foreground/90"
                >
                  <MessageCircle className="size-4 shrink-0" />
                  {c(
                    "Ask about this result",
                    "咨询这个案例",
                    "Спросить об этом результате",
                    "Preguntar por este resultado",
                  )}
                </button>
                {item.doctor_id && (
                  <Link to={`/doctors/profile/${item.doctor_id}`} className="text-sm text-brand px-1">
                    {c("View expert profile", "查看专家资料", "Профиль эксперта", "Ver perfil del experto")}
                  </Link>
                )}
              </div>
            ))}
          </div>

          <aside className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#173B30] px-6 py-6 text-white sm:px-8">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl">
                {c(
                  "Found a look you like?",
                  "看到喜欢的效果了吗？",
                  "Нашли результат, который вам нравится?",
                  "¿Has visto un resultado que te gusta?",
                )}
              </h2>
              <p className="mt-2 text-sm text-white/80">
                {c(
                  "Tell us which photos are closest to what you have in mind. We suggest suitable experts and explain what a written quote includes. Results vary from person to person.",
                  "告诉我们哪些照片最接近你的想法，我们会建议合适的专家，并说明书面报价包含的内容。效果因人而异。",
                  "Расскажите, какие фото ближе всего к вашим пожеланиям. Мы предложим подходящих экспертов и объясним, что входит в письменное предложение. Результаты индивидуальны.",
                  "Dinos qué fotos se acercan más a lo que tienes en mente. Te sugerimos expertos adecuados y explicamos qué incluye un presupuesto por escrito. Los resultados varían según la persona.",
                )}
              </p>
            </div>
            <QuoteCtaButton variant="primary" quoteCtx={{ source: "before_after_footer" }} />
          </aside>

          <div className="mt-12">
            {false && (
              <section className="mb-10">
                <h2 className="mb-6 font-display text-2xl">
                  {c("Video cases", "视频案例", "Видеослучаи", "Casos en vídeo")}
                </h2>
                <TikTokWall items={videos.items} lang={lang} fmtPrice={(value) => `¥${value}`} variant="wall" />
                {videos.hasMore && (
                  <Button className="mt-6" variant="outline" disabled={videos.isLoadingMore} onClick={videos.loadMore}>
                    {c("Load more", "加载更多", "Загрузить ещё", "Cargar más")}
                  </Button>
                )}
              </section>
            )}
            <MedicalDisclaimer />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default BeforeAfterGallery;
