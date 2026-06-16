import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import PlaylistForm from "@/components/playlist/PlaylistForm";

export default async function CreatePlaylistPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6">
        创建歌单
      </h1>
      <PlaylistForm mode="create" />
    </div>
  );
}
