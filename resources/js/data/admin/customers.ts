export type Customer = {
    id: number;
    name: string;
    phone: string | null;
    avatar_url: string | null;
    active: boolean;
    orders_count: number;
    spent: number;
    last: string | null;
};
