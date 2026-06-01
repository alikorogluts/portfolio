import type { BentoData } from '@prisma/client';
import { ArrowUpRight, BriefcaseBusiness, Code2, Sparkles } from 'lucide-react';

interface AboutProps {
  bentoData: BentoData[];
}

function normalize(value: string) {
  return value.toLocaleLowerCase('tr-TR');
}

function isProfileItem(item: BentoData) {
  const value = normalize(`${item.label} ${item.title}`);
  return value.includes('profil') || value.includes('vizyon') || value.includes('analitik') || value.includes('hakk');
}

function isExperienceItem(item: BentoData) {
  const value = normalize(`${item.label} ${item.title} ${item.description}`);
  return value.includes('deneyim') || value.includes('staj') || value.includes('kariyer');
}

export default function About({ bentoData }: AboutProps) {
  const profileItems = bentoData.filter(isProfileItem);
  const experienceItems = bentoData.filter(isExperienceItem);
  const skillItems = bentoData.filter((item) => !isProfileItem(item) && !isExperienceItem(item));

  const leadProfile = profileItems[0];
  const supportProfile = profileItems.slice(1);
  const featuredSkills = skillItems.length > 0 ? skillItems : bentoData.slice(0, 2);

  return (
    <div className="relative flex min-h-[calc(100vh-7rem)] w-full items-center overflow-hidden bg-[#050505] px-4 py-12 text-white md:min-h-screen md:px-8 md:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.18),transparent_30%),radial-gradient(circle_at_80%_30%,rgba(168,85,247,0.14),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.04),transparent_36%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <section className="relative mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/30 backdrop-blur md:p-8">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-slate-300">
            <Sparkles size={14} />
            Hakkımda
          </div>

          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
            Temiz mimariyle hızlı, kullanışlı ve sürdürülebilir ürünler geliştiriyorum.
          </h2>

          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
            {leadProfile?.description ||
              '.NET ekosistemi ve modern frontend teknolojileriyle ölçeklenebilir web deneyimleri tasarlayıp geliştiriyorum.'}
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {supportProfile.length > 0 ? (
              supportProfile.map((item) => <InsightCard key={item.id} item={item} />)
            ) : (
              <>
                <StaticInsight title="Yaklaşım" text="Karmaşık problemleri küçük, test edilebilir ve anlaşılır parçalara ayırırım." />
                <StaticInsight title="Odak" text="Performans, okunabilirlik ve gerçek kullanıcı akışlarını aynı anda önemserim." />
              </>
            )}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="rounded-2xl border border-white/10 bg-[#0b0b0f]/90 p-5 shadow-2xl shadow-black/30 md:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-300">
                  <BriefcaseBusiness size={16} />
                  Deneyimler
                </div>
                <h3 className="text-xl font-semibold tracking-tight">Sahada geliştirdiğim işler</h3>
              </div>
              <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">
                {experienceItems.length} kayıt
              </span>
            </div>

            <div className="space-y-4">
              {experienceItems.length > 0 ? (
                experienceItems.map((item) => <ExperienceItem key={item.id} item={item} />)
              ) : (
                <EmptyBlock text="Henüz deneyim kartı eklenmemiş." />
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/30 md:p-6">
            <div className="mb-5 flex items-center gap-2 text-sm font-medium text-purple-300">
              <Code2 size={16} />
              Teknoloji alanları
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {featuredSkills.length > 0 ? (
                featuredSkills.map((item) => <SkillCard key={item.id} item={item} />)
              ) : (
                <EmptyBlock text="Henüz teknoloji kartı eklenmemiş." />
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function InsightCard({ item }: { item: BentoData }) {
  return (
    <article className="rounded-xl border border-white/10 bg-black/30 p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{item.label}</p>
      <h3 className="mt-2 font-semibold text-white">{item.title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
    </article>
  );
}

function StaticInsight({ title, text }: { title: string; text: string }) {
  return (
    <article className="rounded-xl border border-white/10 bg-black/30 p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Prensip</p>
      <h3 className="mt-2 font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{text}</p>
    </article>
  );
}

function ExperienceItem({ item }: { item: BentoData }) {
  return (
    <article className="group relative rounded-xl border border-white/10 bg-white/[0.035] p-4 transition hover:border-white/20 hover:bg-white/[0.06]">
      <div className="absolute left-0 top-5 h-10 w-1 rounded-r-full" style={{ backgroundColor: item.color }} />
      <div className="pl-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{item.label}</p>
            <h4 className="mt-1 text-lg font-semibold text-white">{item.title}</h4>
          </div>
          <ArrowUpRight className="text-slate-600 transition group-hover:text-slate-300" size={18} />
        </div>
        <p className="mt-3 text-sm leading-6 text-slate-400">{item.description}</p>
      </div>
    </article>
  );
}

function SkillCard({ item }: { item: BentoData }) {
  return (
    <article className="rounded-xl border border-white/10 bg-black/30 p-4">
      <div className="mb-4 h-1.5 w-12 rounded-full" style={{ backgroundColor: item.color }} />
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{item.label}</p>
      <h4 className="mt-2 font-semibold text-white">{item.title}</h4>
      <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
    </article>
  );
}

function EmptyBlock({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-5 text-sm text-slate-500">
      {text}
    </div>
  );
}
