"use server";

export async function getDevToArticles() {
  try {
    const res = await fetch(`https://dev.to/api/articles?top=1&per_page=10`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error("Failed to fetch dev.to articles");
    return await res.json();
  } catch (error) {
    console.error(error);
    return [];
  }
}
