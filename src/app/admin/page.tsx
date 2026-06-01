import type { BentoData, ContactMessage, Project, SiteSettings } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  ArrowUpRight,
  Check,
  FolderKanban,
  Layers3,
  Mail,
  Pencil,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import {
  createBentoAction,
  createProjectAction,
  deleteBentoAction,
  deleteMessageAction,
  deleteProjectAction,
  saveSettingsAction,
  updateBentoAction,
  updateProjectAction,
} from "./actions";

export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("tr-TR", {
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(date: Date) {
  return dateFormatter.format(date);
}

export default async function AdminPage() {
  const [projects, bentoItems, messages, siteSettings] = await Promise.all([
    prisma.project.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.bentoData.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.siteSettings.findFirst({ orderBy: { updatedAt: "desc" } }),
  ]);

  return (
    <div className="min-h-screen bg-[#fafafa] text-black">
      <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-neutral-500">
              <ShieldCheck size={16} />
              Korumalı admin
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">Dashboard</h1>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <NavLink href="#projects">Projeler</NavLink>
            <NavLink href="#bento">Bento</NavLink>
            <NavLink href="#settings">Ayarlar</NavLink>
            <NavLink href="#messages">Mesajlar</NavLink>
            <a
              href="/"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-black px-3 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Site
              <ArrowUpRight size={15} />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric icon={FolderKanban} label="Projeler" value={projects.length} />
          <Metric icon={Layers3} label="Bento kartları" value={bentoItems.length} />
          <Metric icon={Mail} label="Mesajlar" value={messages.length} />
          <Metric icon={Settings} label="Site ayarı" value={siteSettings ? 1 : 0} />
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="space-y-6">
            <Card
              id="projects"
              title="Projeler"
              description="Portfolio sahnesinde listelenen projeler."
              action={<CountBadge>{projects.length} kayıt</CountBadge>}
            >
              <CreateProjectForm />
              <ProjectTable projects={projects} />
            </Card>

            <Card
              id="bento"
              title="Bento kartları"
              description="About bölümünde kullanılan kısa içerik kartları."
              action={<CountBadge>{bentoItems.length} kayıt</CountBadge>}
            >
              <CreateBentoForm />
              <BentoGrid items={bentoItems} />
            </Card>
          </section>

          <aside className="space-y-6">
            <Card id="settings" title="Site ayarları" description="Hero, intro medya ve iletişim linkleri.">
              <SettingsForm settings={siteSettings} />
            </Card>

            <Card
              id="messages"
              title="Mesajlar"
              description="İletişim formundan gelen son mesajlar."
              action={<CountBadge>{messages.length}</CountBadge>}
            >
              <MessageList messages={messages} />
            </Card>

            <Card title="Güvenlik" description="Admin yüzeyi ana sitedeki efektlerden bağımsızdır.">
              <div className="space-y-2">
                <CheckRow text="Basic Auth middleware koruması aktif." />
                <CheckRow text="CRUD işlemleri server action ile çalışır." />
                <CheckRow text="Prism, GSAP veya 3D admin içinde kullanılmaz." />
              </div>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}

function CreateProjectForm() {
  return (
    <details className="mb-4 rounded-lg border border-neutral-200 bg-neutral-50">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          <Plus size={15} />
          Yeni proje
        </span>
        <span className="text-xs text-neutral-500">Aç/Kapat</span>
      </summary>
      <form action={createProjectAction} className="grid gap-4 border-t border-neutral-200 p-4 md:grid-cols-2">
        <Field label="Başlık" name="title" placeholder="Ziraat Teknoloji" />
        <Field label="Teknolojiler" name="tech" placeholder="React, .NET, SignalR" />
        <Field label="Medya URL" name="media" placeholder="https://..." className="md:col-span-2" />
        <MediaSelect />
        <Field label="Renk" name="color" type="color" defaultValue="#000000" />
        <TextArea label="Açıklama" name="description" placeholder="Kısa proje açıklaması" className="md:col-span-2" />
        <SubmitButton icon={Plus}>Projeyi ekle</SubmitButton>
      </form>
    </details>
  );
}

function ProjectTable({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return <EmptyState>Henüz proje yok.</EmptyState>;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">Proje</th>
              <th className="px-4 py-3 font-medium">Tip</th>
              <th className="px-4 py-3 font-medium">Teknolojiler</th>
              <th className="px-4 py-3 font-medium">Tarih</th>
              <th className="px-4 py-3 text-right font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 bg-white">
            {projects.map((project) => (
              <tr key={project.id} className="align-top">
                <td className="px-4 py-4">
                  <div className="flex gap-3">
                    <span
                      className="mt-1 h-3 w-3 shrink-0 rounded-full border border-neutral-300"
                      style={{ backgroundColor: project.color || "#000000" }}
                    />
                    <div>
                      <p className="font-medium text-black">{project.title}</p>
                      <p className="mt-1 line-clamp-2 max-w-md text-neutral-600">{project.description}</p>
                      <details className="mt-3">
                        <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs font-medium hover:bg-neutral-50">
                          <Pencil size={13} />
                          Düzenle
                        </summary>
                        <form action={updateProjectAction} className="mt-3 grid gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 md:grid-cols-2">
                          <input type="hidden" name="id" value={project.id} />
                          <Field label="Başlık" name="title" defaultValue={project.title} />
                          <Field label="Teknolojiler" name="tech" defaultValue={project.tech.join(", ")} />
                          <Field label="Medya URL" name="media" defaultValue={project.media} className="md:col-span-2" />
                          <MediaSelect defaultValue={project.type} />
                          <Field label="Renk" name="color" type="color" defaultValue={project.color || "#000000"} />
                          <TextArea label="Açıklama" name="description" defaultValue={project.description} className="md:col-span-2" />
                          <SubmitButton icon={Save}>Kaydet</SubmitButton>
                        </form>
                      </details>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <Pill>{project.type}</Pill>
                </td>
                <td className="px-4 py-4">
                  <div className="flex max-w-xs flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <Pill key={tech}>{tech}</Pill>
                    ))}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-neutral-600">{formatDate(project.createdAt)}</td>
                <td className="px-4 py-4">
                  <DeleteForm id={project.id} action={deleteProjectAction} label="Sil" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CreateBentoForm() {
  return (
    <details className="mb-4 rounded-lg border border-neutral-200 bg-neutral-50">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium">
          <Plus size={15} />
          Yeni bento kartı
        </span>
        <span className="text-xs text-neutral-500">Aç/Kapat</span>
      </summary>
      <form action={createBentoAction} className="grid gap-4 border-t border-neutral-200 p-4 md:grid-cols-2">
        <Field label="Başlık" name="title" placeholder="Back-End Core" />
        <Field label="Etiket" name="label" placeholder="Tech Stack" />
        <Field label="Renk" name="color" type="color" defaultValue="#000000" />
        <TextArea label="Açıklama" name="description" placeholder="Kart açıklaması" className="md:col-span-2" />
        <SubmitButton icon={Plus}>Kartı ekle</SubmitButton>
      </form>
    </details>
  );
}

function BentoGrid({ items }: { items: BentoData[] }) {
  if (items.length === 0) {
    return <EmptyState>Henüz bento kartı yok.</EmptyState>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <article
          key={item.id}
          className="group overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:border-neutral-300 hover:shadow-md"
        >
          <div className="h-1.5" style={{ backgroundColor: item.color }} />
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Pill>{item.label}</Pill>
                <h3 className="mt-3 truncate text-base font-semibold tracking-tight">{item.title}</h3>
              </div>
              <DeleteForm id={item.id} action={deleteBentoAction} label="Sil" compact />
            </div>

            <p className="mt-3 line-clamp-4 min-h-24 text-sm leading-6 text-neutral-600">{item.description}</p>

            <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-4">
              <time className="text-xs text-neutral-500">{formatDate(item.createdAt)}</time>
              <details className="relative">
                <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs font-medium transition hover:bg-neutral-50">
                  <Pencil size={13} />
                  Düzenle
                </summary>
                <form action={updateBentoAction} className="mt-3 grid gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3 md:absolute md:right-0 md:z-10 md:w-[420px] md:shadow-lg">
                  <input type="hidden" name="id" value={item.id} />
                  <Field label="Başlık" name="title" defaultValue={item.title} />
                  <Field label="Etiket" name="label" defaultValue={item.label} />
                  <Field label="Renk" name="color" type="color" defaultValue={item.color} />
                  <TextArea label="Açıklama" name="description" defaultValue={item.description} />
                  <SubmitButton icon={Save}>Kaydet</SubmitButton>
                </form>
              </details>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function SettingsForm({ settings }: { settings: SiteSettings | null }) {
  return (
    <form action={saveSettingsAction} className="space-y-4">
      <input type="hidden" name="id" value={settings?.id || ""} />
      <Field label="Intro medya" name="introMedia" defaultValue={settings?.introMedia} />
      <MediaSelect name="introType" defaultValue={settings?.introType || "image"} />
      <TextArea label="Hero yazı animasyonu" name="heroTextWriter" defaultValue={settings?.heroTextWriter} />
      <TextArea label="Hero başlığı" name="heroTitle" defaultValue={settings?.heroTitle} />
      <TextArea label="Hero alt metni" name="heroSubtitle" defaultValue={settings?.heroSubtitle} />
      <Field label="LinkedIn" name="contactLinkedIn" defaultValue={settings?.contactLinkedIn} />
      <Field label="GitHub" name="contactGithub" defaultValue={settings?.contactGithub} />
      <Field label="E-posta" name="contactEmail" type="email" defaultValue={settings?.contactEmail} />
      <SubmitButton icon={Save} full>
        Ayarları kaydet
      </SubmitButton>
    </form>
  );
}

function MessageList({ messages }: { messages: ContactMessage[] }) {
  if (messages.length === 0) {
    return <EmptyState>Henüz mesaj yok.</EmptyState>;
  }

  return (
    <div className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
      {messages.map((message) => (
        <article key={message.id} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="line-clamp-1 font-medium">{message.subject}</p>
              <a href={`mailto:${message.email}`} className="mt-1 block truncate text-sm text-neutral-600 hover:text-black">
                {message.name} · {message.email}
              </a>
            </div>
            <DeleteForm id={message.id} action={deleteMessageAction} label="Sil" compact />
          </div>
          <p className="mt-3 line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-neutral-700">{message.message}</p>
          <time className="mt-3 block text-xs text-neutral-500">{formatDate(message.createdAt)}</time>
        </article>
      ))}
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  placeholder,
  type = "text",
  className = "",
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  type?: string;
  className?: string;
}) {
  return (
    <label className={`block space-y-1.5 text-sm ${className}`}>
      <span className="font-medium text-neutral-700">{label}</span>
      <input
        required
        type={type}
        name={name}
        defaultValue={defaultValue || ""}
        placeholder={placeholder}
        className="h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-black/10"
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
  placeholder,
  className = "",
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  placeholder?: string;
  className?: string;
}) {
  return (
    <label className={`block space-y-1.5 text-sm ${className}`}>
      <span className="font-medium text-neutral-700">{label}</span>
      <textarea
        required
        name={name}
        rows={3}
        defaultValue={defaultValue || ""}
        placeholder={placeholder}
        className="w-full resize-y rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm leading-6 text-black outline-none transition placeholder:text-neutral-400 focus:border-black focus:ring-2 focus:ring-black/10"
      />
    </label>
  );
}

function MediaSelect({
  name = "type",
  defaultValue = "image",
}: {
  name?: string;
  defaultValue?: string;
}) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium text-neutral-700">Medya tipi</span>
      <select
        required
        name={name}
        defaultValue={defaultValue}
        className="h-10 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm text-black outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
      >
        <option value="image">image</option>
        <option value="video">video</option>
      </select>
    </label>
  );
}

function DeleteForm({
  id,
  action,
  label,
  compact = false,
}: {
  id: string;
  action: (formData: FormData) => Promise<void>;
  label: string;
  compact?: boolean;
}) {
  return (
    <form action={action} className="flex justify-end">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        title={label}
        className={`inline-flex items-center justify-center gap-2 rounded-md border border-red-200 bg-white font-medium text-red-600 transition hover:bg-red-50 ${
          compact ? "h-8 w-8" : "h-9 px-3 text-sm"
        }`}
      >
        <Trash2 size={14} />
        {!compact && label}
      </button>
    </form>
  );
}

function SubmitButton({
  icon: Icon,
  full = false,
  children,
}: {
  icon: LucideIcon;
  full?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="submit"
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-md bg-black px-4 text-sm font-medium text-white transition hover:bg-neutral-800 ${
        full ? "w-full" : "w-fit"
      }`}
    >
      <Icon size={15} />
      {children}
    </button>
  );
}

function Card({
  id,
  title,
  description,
  action,
  children,
}: {
  id?: string;
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm md:p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-neutral-600">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Metric({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-neutral-600">{label}</p>
        <Icon size={17} className="text-neutral-500" />
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-flex h-9 items-center rounded-md border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-700 transition hover:border-neutral-300 hover:text-black"
    >
      {children}
    </a>
  );
}

function CountBadge({ children }: { children: ReactNode }) {
  return (
    <span className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-600">
      {children}
    </span>
  );
}

function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-xs font-medium text-neutral-700">
      {children}
    </span>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center text-sm text-neutral-500">
      {children}
    </div>
  );
}

function CheckRow({ text }: { text: string }) {
  return (
    <div className="flex gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm text-neutral-700">
      <Check className="mt-0.5 shrink-0 text-emerald-600" size={15} />
      <span>{text}</span>
    </div>
  );
}
