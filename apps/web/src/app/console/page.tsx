import { ConsoleApp } from "@/components/console-app";

export const metadata = {
  title: "Console",
};

export default async function ConsolePage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  return <ConsoleApp initialTab={params?.tab} />;
}
