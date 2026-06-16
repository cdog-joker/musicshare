/**
 * 网易云音乐 API 客户端
 * 依赖: NeteaseCloudMusicApi 服务需单独部署
 * 部署方式: docker run -d -p 3000:3000 binaryify/netease_cloud_music_api
 */

const NETEASE_API_BASE = process.env.NETEASE_API_URL || "http://localhost:3000";

interface NeteaseSong {
  id: number;
  name: string;
  ar: { id: number; name: string }[];
  al: { id: number; name: string; picUrl: string };
  dt: number; // 时长(毫秒)
  alia?: string[];
}

interface NeteasePlaylistResponse {
  code: number;
  playlist?: {
    tracks: NeteaseSong[];
  };
  songs?: NeteaseSong[];
}

export async function fetchNeteasePlaylist(playlistId: string, limit = 30) {
  const url = `${NETEASE_API_BASE}/playlist/track/all?id=${playlistId}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`网易云API请求失败: ${res.status}`);
  }
  return res.json() as Promise<NeteasePlaylistResponse>;
}

export async function fetchNeteaseSongUrl(songId: number) {
  const url = `${NETEASE_API_BASE}/song/url?id=${songId}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`获取歌曲URL失败: ${res.status}`);
  }
  return res.json();
}

export async function fetchNeteaseLyric(songId: number) {
  const url = `${NETEASE_API_BASE}/lyric?id=${songId}`;
  const res = await fetch(url);
  if (!res.ok) {
    return null;
  }
  return res.json();
}

// 网易云热歌榜 playlist id: 3778678
export const NETEASE_HOT_PLAYLIST_ID = "3778678";
