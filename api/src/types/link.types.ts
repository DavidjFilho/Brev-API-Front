export type LinkDto = {
  id: number;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  accessCount: number;
  createdAt: Date;
};

export type LinkListItemDto = Omit<LinkDto, "id">;

