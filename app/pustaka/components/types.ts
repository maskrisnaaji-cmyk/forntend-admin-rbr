export interface BookItem {
  id?: number;
  code: string;
  title: string;
  category: string;
  status: string;
  borrower: string;
  coverImage?: string;
  digital_url?: string;
  efaksimili_url?: string;
}
