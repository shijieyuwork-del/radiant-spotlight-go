import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronRight, Globe, MapPin } from "lucide-react";
import AsiaNavbar from "@/components/AsiaNavbar";
import Footer from "@/components/Footer";
import PageMeta from "@/components/PageMeta";
import { Button } from "@/components/ui/button";
import { ClinicPhotoGallery } from "@/components/clinics/ClinicPhotoGallery";
import { ClinicDescription } from "@/components/clinics/ClinicDescription";
import { ClinicExperts } from "@/components/clinics/ClinicExperts";
import { ClinicComparisonInfo } from "@/components/clinics/ClinicComparisonInfo";
import { ClinicCredentials } from "@/components/clinics/ClinicCredentials";
import { findClinicCredentials } from "@/data/clinicCredentials";
import { useQuote } from "@/components/QuoteRequest";
import { CITIES } from "@/data/cities";
import { findClinicBySlug, getClinicPath } from "@/data/clinicDirectory";
import { findClinicPublicProfile } from "@/data/clinicProfiles";
import { clinicPhotos } from "@/lib/clinic-photo";
import { useClinicDirectory } from "@/hooks/use-clinic-directory";
import { useAsia } from "@/lib/asia-i18n";
import { asiaCopy } from "@/lib/asia-copy";
import { clinicPageMeta } from "@/lib/clinic-seo";
import { caseCoverUrl, caseFacts, casePath } from "@/lib/case-seo";
import { getBrowserClient } from "@/lib/browser-client";
import { signedUrls } from "@/lib/storage-urls";
import { localizedField, type Lang } from "@/lib/i18n-content";
import { isBeforeAfterCaseVisible } from "@/hooks/use-before-after";

type ClinicCaseDoctor = { id: string; name: string; i18n: unknown };
type ClinicCaseVideo = { id: string; procedure: string | null; city: string | null; i18n: unknown };
type ClinicCaseThumb = { id: string; url: string; label: string; video?: ClinicCaseVideo };

/**
 * Published cases grouped by expert: up to four thumbnails each (photo sets first, then case videos)
 * and one link to the full list on the expert's profile. Experts without cases are not listed.
 */
function ClinicDoctorCases({ doctors, lang, title }: { doctors: ClinicCaseDoctor[]; lang: Lang; title: string }) {
  const ids = doctors
    .map((doctor) => doctor.id)
    .sort()
    .join(",");
  const [thumbs, setThumbs] = useState<Record<string, ClinicCaseThumb[]>>({});
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    let active = true;
    if (!ids) return;
    void (async () => {
      const client = await getBrowserClient();
      const idList = ids.split(",");
      const [photoResult, videoResult] = await Promise.all([
        client
          .from("before_after_cases")
          .select("id,doctor_id,after_path,procedure,i18n,created_at")
          .eq("status", "published")
          .in("doctor_id", idList)
          .order("created_at", { ascending: false }),
        client
          .from("videos")
          .select("id,doctor_id,cover_path,procedure,city,i18n,created_at")
          .eq("status", "published")
          .in("doctor_id", idList)
          .order("created_at", { ascending: false })
          .order("id"),
      ]);
      const photoRows = (
        (photoResult.data ?? []) as {
          id: string;
          doctor_id: string | null;
          after_path: string;
          procedure: string | null;
          i18n: unknown;
        }[]
      ).filter((row) => row.doctor_id && isBeforeAfterCaseVisible(row.id));
      const videoRows = (
        (videoResult.data ?? []) as {
          id: string;
          doctor_id: string | null;
          cover_path: string | null;
          procedure: string | null;
          city: string | null;
          i18n: unknown;
        }[]
      ).filter((row) => row.doctor_id);
      const total: Record<string, number> = {};
      const picked: typeof photoRows = [];
      for (const row of photoRows) {
        const key = row.doctor_id as string;
        total[key] = (total[key] ?? 0) + 1;
        if (total[key] <= 4) picked.push(row);
      }
      const urls = await signedUrls(
        "before-after",
        picked.map((row) => row.after_path),
      );
      const grouped: Record<string, ClinicCaseThumb[]> = {};
      picked.forEach((row, index) => {
        const key = row.doctor_id as string;
        (grouped[key] ??= []).push({
          id: row.id,
          url: urls[index] ?? "",
          label: localizedField(row.i18n, "procedure", lang, row.procedure ?? ""),
        });
      });
      for (const row of videoRows) {
        const key = row.doctor_id as string;
        total[key] = (total[key] ?? 0) + 1;
        const list = (grouped[key] ??= []);
        if (list.length < 4 && row.cover_path) {
          list.push({
            id: row.id,
            url: caseCoverUrl({ id: row.id, cover_path: row.cover_path }),
            label: caseFacts(row, lang).procedure,
            video: { id: row.id, procedure: row.procedure, city: row.city, i18n: row.i18n },
          });
        }
      }
      if (active) {
        setCounts(total);
        setThumbs(grouped);
      }
    })().catch(() => undefined);
    return () => {
      active = false;
    };
  }, [ids, lang]);
  const withCases = doctors.filter((doctor) => (counts[doctor.id] ?? 0) > 0);
  if (withCases.length === 0) return null;
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-4 space-y-8">
        {withCases.map((doctor) => {
          const name = localizedField(doctor.i18n, "name", lang, doctor.name);
          const list = thumbs[doctor.id] ?? [];
          const total = counts[doctor.id] ?? 0;
          const profile = `/doctors/profile/${doctor.id}`;
          return (
            <div key={doctor.id} className="border-t border-border/70 pt-6 first:border-t-0 first:pt-0">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-lg font-medium">
                  <Link to={profile} className="hover:underline">
                    {name}
                  </Link>
                </h3>
                <Link to={profile} className="text-sm text-brand underline underline-offset-4">
                  {lang === "zh"
                    ? `查看全部 ${total} 个案例`
                    : lang === "ru"
                      ? `Все случаи: ${total}`
                      : lang === "es"
                        ? `Ver los casos (${total})`
                        : total === 1
                          ? "View the case"
                          : `View all ${total} cases`}
                </Link>
              </div>
              {list.length > 0 && (
                <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {list.map((thumb) => (
                    <li key={thumb.id}>
                      <Link
                        to={thumb.video ? casePath(thumb.video, doctor) : profile}
                        className="block overflow-hidden rounded-xl border border-border/70 hover:border-primary/50"
                      >
                        {thumb.url ? (
                          <img
                            src={thumb.url}
                            alt={`${thumb.label} · ${name}`}
                            loading="lazy"
                            className="aspect-square w-full object-cover"
                          />
                        ) : (
                          <div className="aspect-square w-full bg-muted" />
                        )}
                        <span className="block truncate px-2 py-1.5 text-xs text-muted-foreground">{thumb.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function ClinicDetail() {
  const { slug = "" } = useParams();
  const { lang } = useAsia();
  const c = <T,>(en: T, zh: T, ru: T, es: T) => asiaCopy(lang, { en, zh, ru, es });
  const { clinics, doctors, isLoading, isError, refetch } = useClinicDirectory();
  const clinic = findClinicBySlug(slug, clinics);
  const city = CITIES.find((item) => item.slug === clinic?.citySlug);
  const { open } = useQuote();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!clinic || !city) {
    const title = isLoading
      ? c("Loading hospital details…", "正在加载医院详情…", "Загрузка сведений…", "Cargando detalles…")
      : isError
        ? c(
            "Hospital details are temporarily unavailable",
            "医院详情暂时无法加载",
            "Сведения временно недоступны",
            "Detalles temporalmente no disponibles",
          )
        : c("Hospital not found", "未找到这家医院", "Учреждение не найдено", "Centro no encontrado");
    return (
      <div className="min-h-screen bg-background">
        <PageMeta title={title} description={title} path={getClinicPath(slug)} robots="noindex, follow" />
        <AsiaNavbar />
        <main className="container min-h-[55vh] py-16" aria-busy={isLoading}>
          <h1 className="font-display text-3xl font-medium" aria-live="polite">
            {title}
          </h1>
          {isLoading && <div className="mt-8 h-48 max-w-3xl rounded-2xl bg-muted motion-safe:animate-pulse" />}
          {isError && (
            <Button className="mt-6 mr-4" onClick={() => void refetch()}>
              {c("Try again", "重试", "Повторить", "Reintentar")}
            </Button>
          )}
          <Button asChild variant="outline" className="mt-6">
            <Link to="/clinics">
              {c("Back to all hospitals", "返回医院目录", "Все учреждения", "Volver al directorio")}
            </Link>
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const name = lang === "zh" ? clinic.nameZh : clinic.nameEn;
  const publicProfile = findClinicPublicProfile(clinic);
  const websiteUrl = clinic.websiteUrl || findClinicCredentials(clinic)?.websiteUrl;
  const secondary = lang === "zh" ? clinic.nameEn : clinic.nameZh;
  const cityName = lang === "zh" ? city.zh : city.en;
  const area =
    lang === "zh" ? (publicProfile?.campus?.areaZh ?? clinic.areaZh) : (publicProfile?.campus?.areaEn ?? clinic.areaEn);
  const photos = clinicPhotos(clinic);
  const description = (lang === "zh" ? clinic.descriptionZh : clinic.descriptionEn) ?? "";
  const related = clinics.filter((item) => item.citySlug === clinic.citySlug && item.slug !== clinic.slug).slice(0, 3);
  const experts = doctors.filter((doctor) => clinic.doctorIds.includes(doctor.id));
  const cityDirectory = `/clinics?city=${city.slug}`;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta {...clinicPageMeta(clinic)} />
      <AsiaNavbar />
      <main className="container max-w-7xl pb-16 pt-6 md:pt-10">
        <nav
          aria-label={c("Breadcrumb", "面包屑导航", "Навигационная цепочка", "Ruta de navegación")}
          className="text-xs text-muted-foreground sm:text-sm"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="rounded-sm hover:underline">
                {c("Home", "首页", "Главная", "Inicio")}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <Link to="/clinics" className="rounded-sm hover:underline">
                {c("Clinics & hospitals", "医院与诊所", "Клиники и больницы", "Clínicas y hospitales")}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li aria-current="page" className="min-w-0 break-words text-foreground">
              {name}
            </li>
          </ol>
        </nav>

        <header className="my-8 max-w-5xl md:my-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {c(
              "Hospital & clinic directory",
              "医院与诊所目录",
              "Каталог клиник и больниц",
              "Directorio de clínicas y hospitales",
            )}
          </p>
          <h1 className="mt-4 break-words font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {name}
          </h1>
          {secondary && secondary !== name && (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">{secondary}</p>
          )}
          <p className="mt-5 flex items-center gap-2 text-sm">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <Link to={cityDirectory} className="underline underline-offset-4">
              {cityName}
            </Link>
            <span className="text-muted-foreground">· {c("China", "中国", "Китай", "China")}</span>
          </p>
          {websiteUrl && (
            <p className="mt-3 flex items-center gap-2 text-sm">
              <Globe className="size-4 shrink-0" aria-hidden="true" />
              <a
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="break-all underline underline-offset-4"
              >
                {c("Official website", "官方网站", "Официальный сайт", "Sitio web oficial")}
              </a>
            </p>
          )}
        </header>

        {publicProfile && (
          <ClinicComparisonInfo
            profile={publicProfile}
            onAsk={() => open({ hospitalName: clinic.nameEn, city: city.en, source: "clinic_detail" })}
          />
        )}
        <ClinicCredentials clinic={clinic} />

        <div className="grid items-start gap-8 lg:grid-cols-3 lg:gap-10">
          <div className="min-w-0 space-y-8 lg:col-span-2">
            <ClinicPhotoGallery key={clinic.slug} photos={photos} name={name} />
            <section aria-labelledby="clinic-overview-title">
              <h2 id="clinic-overview-title" className="font-display text-2xl font-medium">
                {c("About this listing", "关于此机构资料", "Об этой странице", "Sobre esta ficha")}
              </h2>
              {description && <ClinicDescription description={description} language={lang} />}
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {c(
                  `This page brings together the directory information, available photographs and published expert profiles for ${clinic.nameEn} in ${city.en}.`,
                  `本页汇集${city.zh}${clinic.nameZh}的目录资料、现有实拍图片和已发布的关联专家资料。`,
                  `На этой странице собраны сведения из каталога, доступные фотографии и опубликованные профили специалистов учреждения ${clinic.nameEn}, ${city.en}.`,
                  `Esta página reúne los datos del directorio, las fotografías disponibles y los perfiles publicados de ${clinic.nameEn}, en ${city.en}.`,
                )}
              </p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {c(
                  "A directory listing is not an endorsement or confirmation of a partnership. Confirm current licensing, departments, services and appointment availability directly with the institution.",
                  "目录收录不代表推荐或合作关系确认。请直接向机构核实当前执照、科室、服务及可预约时间。",
                  "Запись в каталоге не означает рекомендацию или подтверждение партнёрства. Уточняйте лицензии, отделения, услуги и доступность приёма непосредственно в учреждении.",
                  "La inclusión no implica recomendación ni confirmación de colaboración. Confirma las licencias, departamentos, servicios y disponibilidad directamente con el centro.",
                )}
              </p>
            </section>
            <ClinicExperts doctors={experts} isLoading={isLoading} isError={isError} retry={() => void refetch()} />
            <ClinicDoctorCases
              doctors={experts}
              lang={lang}
              title={c("Published cases", "已发布案例", "Опубликованные случаи", "Casos publicados")}
            />
          </div>

          <aside
            className="min-w-0 rounded-2xl border border-primary/20 bg-primary/5 p-6 lg:sticky lg:top-36"
            aria-labelledby="clinic-location-title"
          >
            <h2 id="clinic-location-title" className="font-display text-xl font-medium">
              {c("Location", "所在位置", "Расположение", "Ubicación")}
            </h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="text-muted-foreground">{c("Destination", "目的地", "Направление", "Destino")}</dt>
                <dd className="mt-1 font-medium">
                  {cityName}, {c("China", "中国", "Китай", "China")}
                </dd>
              </div>
              {area && (
                <div>
                  <dt className="text-muted-foreground">
                    {c("Listed area", "目录记录区域", "Район в каталоге", "Zona indicada")}
                  </dt>
                  <dd className="mt-1 font-medium">{area}</dd>
                </div>
              )}
              {clinic.nameZh && (
                <div>
                  <dt className="text-muted-foreground">
                    {c("Chinese name", "中文名称", "Название на китайском", "Nombre en chino")}
                  </dt>
                  <dd className="mt-1 break-words leading-6">{clinic.nameZh}</dd>
                </div>
              )}
            </dl>
            <p className="mt-5 text-xs leading-5 text-muted-foreground">
              {c(
                "Confirm the exact campus and street address before travelling.",
                "出行前请确认具体院区及街道地址。",
                "Перед поездкой уточните корпус и точный адрес.",
                "Confirma la sede y la dirección exacta antes de viajar.",
              )}
            </p>
            <Link
              to={`/cities/${city.slug}`}
              className="mt-5 inline-flex items-center gap-2 rounded-sm text-sm font-medium underline underline-offset-4"
            >
              {c(`Explore ${cityName}`, `查看${cityName}指南`, `О городе ${cityName}`, `Explorar ${cityName}`)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <div className="mt-6 border-t border-primary/20 pt-6">
              <h3 className="font-medium">
                {c(
                  "Talk to Sino Aesthetics",
                  "联系 Sino Aesthetics",
                  "Связаться с Sino Aesthetics",
                  "Habla con Sino Aesthetics",
                )}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {c(
                  "Ask our team about this hospital and your travel plans.",
                  "向我们的团队咨询此医院及出行安排。",
                  "Задайте нашей команде вопросы об учреждении и поездке.",
                  "Pregunta a nuestro equipo sobre este centro y tus planes de viaje.",
                )}
              </p>
              <Button
                className="mt-5 h-auto min-h-12 w-full whitespace-normal rounded-full px-5 py-3 text-foreground"
                onClick={() => open({ hospitalName: clinic.nameEn, city: city.en, source: "clinic_detail" })}
              >
                {c("Ask about this hospital", "咨询这家医院", "Узнать об учреждении", "Consultar sobre este centro")}
                <ArrowRight className="ml-2 size-4 shrink-0" aria-hidden="true" />
              </Button>
            </div>
          </aside>
        </div>

        <section aria-labelledby="related-clinics-title" className="mt-14 border-t border-border/70 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="related-clinics-title" className="font-display text-2xl font-medium">
              {c(
                `More hospitals in ${cityName}`,
                `${cityName}的更多医院`,
                `Другие учреждения: ${cityName}`,
                `Más centros en ${cityName}`,
              )}
            </h2>
            <Link to={cityDirectory} className="text-sm underline underline-offset-4">
              {c("View all", "查看全部", "Смотреть все", "Ver todos")}
            </Link>
          </div>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  to={getClinicPath(item)}
                  className="group flex h-full items-start justify-between gap-3 rounded-xl border border-border/70 p-5 hover:border-primary/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span>
                    <h3 className="font-medium leading-6 group-hover:underline">
                      {lang === "zh" ? item.nameZh : item.nameEn}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">{lang === "zh" ? item.areaZh : item.areaEn}</p>
                  </span>
                  <ArrowRight className="mt-1 size-4 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <Link to={cityDirectory} className="mt-8 inline-flex items-center gap-2 text-sm underline underline-offset-4">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {c("Back to directory", "返回医院目录", "Назад к каталогу", "Volver al directorio")}
        </Link>
      </main>
      <Footer />
    </div>
  );
}
