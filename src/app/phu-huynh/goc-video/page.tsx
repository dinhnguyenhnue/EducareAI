import { VideoCornerPage } from "@/components/video/VideoCornerPage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Góc video Tin học" };

export default function Page({ searchParams }: { searchParams: Promise<{ video?: string }> }) {
  return <VideoCornerPage basePath="/phu-huynh/goc-video" searchParams={searchParams} />;
}
