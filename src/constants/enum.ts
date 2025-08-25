export enum TaskStatus {
  OPEN = "open",
  PENDING = "pending",
  CLAIM = "ready_to_claim",
  COMPLETED = "completed",
}
export enum SocialType {
  TelegramJoin = "telegram_join",
  YouTubeWatch = "youtube_watch",
  YoutubeLike = "youtube_like",
  YoutubeComment = "youtube_comment",
  YoutubeSubscribe = "youtube_subscribe",
  InstagramFollow = "instagram_follow",
  InstagramComment = "instagram_comment",
  InstagramLike = "instagram_like",
  XShare = "x_share",
  XComment = "x_comment",
  XFollow = "x_follow",
  XLike = "x_like",
  TikTokLike = "tiktok_like",
  TikTokWatch = "tiktok_watch",
  TikTokComment = "tiktok_comment",
}
export enum ReferralType {
  Invite_5 = "invite_5",
  Invite_10 = "invite_10",
  Invite_20 = "invite_20",
}
export enum MessageStatusEnum {
  SENDING = "SENDING",
  SENT = "SENT",
  DELIVERED = "DELIVERED",
  SEEN = "SEEN",
}
export enum ChatTypeEnum {
  COMMUNITY = "community",
  PRIVATE = "private",
  AI = "ai",
}
export enum GameEnum {
  LOTTERY = "Lottery Spinner Game",
  FLAPPY = "Flappy Jfox",
  MINESWEEPER = "Minesweeper",
  SODUKU = "Sudoku",
  SUPPER = "Super Jfox",
}

export enum ChatStatusEnum {
  ACTIVE = "active",
  ARCHIVED = "archived",
  DELETED = "deleted",
}

export enum MessageTypeEnum {
  TEXT = "text",
  IMAGE = "image",
  FILE = " file",
  VIDEO = "video",
  AUDIO = "audio",
  SYSTEM = "system",
  AI = "ai",
}
export enum ChatTabEnum {
  Community = "Community",
  JFox = "JFox",
}
export enum TransactionTypeEnum {
  TASK_REWARD = "task_reward",
  REFERRAL_BONUS = "referral_bonus",
  LOTTERY_ENTRY = "lottery_entry",
  SPINNER_REWARD = "spinner_reward",
  TREE_SHAKE_REWARD = "tree_shake_reward",
  GAME_LEADERBOARD_REWARD = "game_leaderboard_reward",
  SWAP = "swap",
  GAME_ENTRY = "game_entry",
}
export enum SocialTypeEnum {
  X = "x",
  Google = "google",
  Instagram = "instagram",
  Facebook = "facebook",
  Metamask = "metamask",
  Phantom = "phantom",
}
export enum TransactionStatusEnum {
  PENDING = "Pending",
  COMPLETED = "Completed",
  FAILED = "Failed",
  EXPIRED = "Expired",
}
export enum PrizeTypeEnum {
  POINT = "POINT",
  TOKEN = "TOKEN",
  NONE = "NONE",
  EXTRA_SPIN = "EXTRA_SPIN",
  DOUBLE_POINTS_24H = "DOUBLE_POINTS_24H",
}

export enum CryptoCurrencyEnum {
  JFOX = "JFOX",
  SOL = "SOL",
  USDT = "USDT",
  USDC = "USDC",
  //...
}

export enum BlockchainNameEnum {
  ethereum = "ethereum",
  solana = "solana",
  //...
}
