import { Song, Playlist, User, Comment } from "@prisma/client";

// 扩展类型（含关联数据）
export type SongWithUploader = Song & {
  uploader: Pick<User, "id" | "username" | "avatarUrl">;
  tags?: { tag: { id: string; name: string } }[];
  _count?: { likes: number; favorites: number; comments: number };
};

export type SongWithDetails = Song & {
  uploader: Pick<User, "id" | "username" | "avatarUrl">;
  tags: { tag: { id: string; name: string } }[];
  _count: { likes: number; favorites: number; comments: number };
};

export type PlaylistWithOwner = Playlist & {
  owner: Pick<User, "id" | "username" | "avatarUrl">;
  _count?: { songs: number };
};

export type PlaylistWithSongs = Playlist & {
  owner: Pick<User, "id" | "username" | "avatarUrl">;
  songs: {
    song: SongWithUploader;
    position: number;
    addedAt: Date;
  }[];
  _count: { songs: number };
};

export type CommentWithUser = Comment & {
  user: Pick<User, "id" | "username" | "avatarUrl">;
  replies?: CommentWithUser[];
};

export type UserProfile = User & {
  _count: {
    uploadedSongs: number;
    playlists: number;
    followers: number;
    followings: number;
    likes: number;
  };
};

// 播放器类型
export interface PlayerTrack {
  id: string;
  title: string;
  artist: string;
  coverUrl: string | null;
  fileUrl: string | null;
  externalUrl: string | null;
  duration: number;
  lyrics: string | null;
}

export type PlayMode = "sequential" | "shuffle" | "repeat-one" | "repeat-all";
