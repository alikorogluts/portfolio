"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

function readText(formData: FormData, key: string) {
  const value = formData.get(key);

  if (typeof value !== "string") {
    throw new Error(`${key} alanı eksik.`);
  }

  return value.trim();
}

function readOptionalText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readMediaType(formData: FormData, key = "type") {
  const value = readText(formData, key);

  if (value !== "image" && value !== "video") {
    throw new Error("Medya tipi image veya video olmalıdır.");
  }

  return value;
}

function readTechList(formData: FormData) {
  return readText(formData, "tech")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function revalidatePortfolio() {
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function createProjectAction(formData: FormData) {
  await prisma.project.create({
    data: {
      title: readText(formData, "title"),
      description: readText(formData, "description"),
      tech: readTechList(formData),
      media: readText(formData, "media"),
      type: readMediaType(formData),
      color: readOptionalText(formData, "color") || null,
    },
  });

  revalidatePortfolio();
}

export async function updateProjectAction(formData: FormData) {
  await prisma.project.update({
    where: { id: readText(formData, "id") },
    data: {
      title: readText(formData, "title"),
      description: readText(formData, "description"),
      tech: readTechList(formData),
      media: readText(formData, "media"),
      type: readMediaType(formData),
      color: readOptionalText(formData, "color") || null,
    },
  });

  revalidatePortfolio();
}

export async function deleteProjectAction(formData: FormData) {
  await prisma.project.delete({
    where: { id: readText(formData, "id") },
  });

  revalidatePortfolio();
}

export async function createBentoAction(formData: FormData) {
  await prisma.bentoData.create({
    data: {
      title: readText(formData, "title"),
      label: readText(formData, "label"),
      description: readText(formData, "description"),
      color: readText(formData, "color"),
    },
  });

  revalidatePortfolio();
}

export async function updateBentoAction(formData: FormData) {
  await prisma.bentoData.update({
    where: { id: readText(formData, "id") },
    data: {
      title: readText(formData, "title"),
      label: readText(formData, "label"),
      description: readText(formData, "description"),
      color: readText(formData, "color"),
    },
  });

  revalidatePortfolio();
}

export async function deleteBentoAction(formData: FormData) {
  await prisma.bentoData.delete({
    where: { id: readText(formData, "id") },
  });

  revalidatePortfolio();
}

export async function saveSettingsAction(formData: FormData) {
  const id = readOptionalText(formData, "id");
  const data = {
    introMedia: readText(formData, "introMedia"),
    introType: readMediaType(formData, "introType"),
    heroTextWriter: readText(formData, "heroTextWriter"),
    heroTitle: readText(formData, "heroTitle"),
    heroSubtitle: readText(formData, "heroSubtitle"),
    contactLinkedIn: readText(formData, "contactLinkedIn"),
    contactGithub: readText(formData, "contactGithub"),
    contactEmail: readText(formData, "contactEmail"),
  };

  if (id) {
    await prisma.siteSettings.update({
      where: { id },
      data,
    });
  } else {
    await prisma.siteSettings.create({ data });
  }

  revalidatePortfolio();
}

export async function deleteMessageAction(formData: FormData) {
  await prisma.contactMessage.delete({
    where: { id: readText(formData, "id") },
  });

  revalidatePath("/admin");
}
